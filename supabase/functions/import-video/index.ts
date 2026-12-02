import { createClient } from "npm:@supabase/supabase-js@2";
import { GoogleAuth } from "npm:google-auth-library@9";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 try{
 const authorization=req.headers.get("Authorization");
 if(!authorization)return reply({error:"Authentication required"},401);
 const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_ANON_KEY")!,{global:{headers:{Authorization:authorization}}});
 const {data:{user}}=await db.auth.getUser();
 if(!user)return reply({error:"Invalid session"},401);
 const {data:member}=await db.from("app_members").select("user_id").eq("user_id",user.id).maybeSingle();
 if(!member)return reply({error:"Access denied"},403);
 const {url,title}=await req.json();
 const source=new URL(url);
 const allowed=(Deno.env.get("IMPORT_ALLOWED_HOSTS")||"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean);
 if(source.protocol!=="https:"||source.username||source.password||source.port||!allowed.includes(source.hostname.toLowerCase()))return reply({error:"Source host is not authorised for importing"},400);
 const folder=Deno.env.get("GOOGLE_DRIVE_IMPORT_FOLDER");
 if(!folder)return reply({error:"Import folder is not configured"},503);
 const auth=new GoogleAuth({credentials:JSON.parse(Deno.env.get("GOOGLE_DRIVE_CREDENTIALS")!),scopes:["https://www.googleapis.com/auth/drive"]});
 const token=(await (await auth.getClient()).getAccessToken()).token;
 const headers={Authorization:"Bearer "+token};
 const video=await fetch(source.href,{redirect:"error",signal:AbortSignal.timeout(90000)});
 if(!video.ok||!video.body)return reply({error:"Source unavailable"},422);
 const mime=video.headers.get("content-type")?.split(";")[0]||"";
 const size=Number(video.headers.get("content-length"));
 if(!mime.startsWith("video/")||!Number.isSafeInteger(size)||size<=0||size>100*1024*1024){await video.body.cancel();return reply({error:"Import requires a video with known size up to 100 MB"},422);}
 const name=String(title||decodeURIComponent(source.pathname.split("/").pop()||"Video")).slice(0,180);
 const start=await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true",{method:"POST",headers:{...headers,"Content-Type":"application/json","X-Upload-Content-Type":mime,"X-Upload-Content-Length":String(size)},body:JSON.stringify({name,parents:[folder]})});
 const location=start.headers.get("location");
 if(!start.ok||!location){await video.body.cancel();return reply({error:"Drive upload initialization failed: "+start.status},502);}
 const upload=await fetch(location,{method:"PUT",headers:{...headers,"Content-Type":mime,"Content-Length":String(size)},body:video.body});
 if(!upload.ok)return reply({error:"Drive upload failed: "+upload.status},502);
 const file=await upload.json();
 if(!file.id)return reply({error:"Drive did not return a file ID"},502);
 const embed="https://drive.google.com/file/d/"+file.id+"/preview";
 const row={id:crypto.randomUUID(),owner:user.id,url:embed,title:name,embed,kind:"drive",smart_download:true};
 const {error}=await db.from("shared_video_links").upsert(row,{onConflict:"owner,embed"});
 if(error)return reply({error:"File saved to Drive but library registration failed",fileId:file.id},502);
 return reply({video:row});
 }catch(e){console.error("Import failed",e instanceof Error?e.name:"unknown");return reply({error:"Import interrupted or configuration unavailable"},502);}
});
