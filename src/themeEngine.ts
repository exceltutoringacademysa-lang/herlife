export type PaletteName = 'plum' | 'ocean' | 'rose' | 'sage' | 'sunset' | 'midnight';
export type Palette = { label:string; accent:string; deep:string; soft:string; day:string; dark:string };
export const palettes:Record<PaletteName,Palette>={
 plum:{label:'Royal plum',accent:'#69446f',deep:'#402747',soft:'#f1e8f2',day:'#f9f6f9',dark:'#1b151e'},
 ocean:{label:'Ocean breeze',accent:'#26769b',deep:'#164965',soft:'#e2f4fa',day:'#f5fbfe',dark:'#0c2030'},
 rose:{label:'Rose garden',accent:'#a34f74',deep:'#722948',soft:'#fce8ef',day:'#fff8fa',dark:'#2b1724'},
 sage:{label:'Sage & forest',accent:'#407963',deep:'#205342',soft:'#e5f4e8',day:'#f8fcf8',dark:'#12261f'},
 sunset:{label:'Golden sunset',accent:'#aa642b',deep:'#763d1e',soft:'#fff0df',day:'#fffaf4',dark:'#2b1d15'},
 midnight:{label:'Deep indigo',accent:'#565bb3',deep:'#30347a',soft:'#eceefe',day:'#f8f9ff',dark:'#13172c'},
};
export const DEFAULT_PALETTE:PaletteName='plum';
export function isPaletteName(value:string|null):value is PaletteName{return value!==null&&Object.prototype.hasOwnProperty.call(palettes,value);}
export function getSavedPalette():PaletteName{
 try{const saved=localStorage.getItem('herlife-palette');return isPaletteName(saved)?saved:DEFAULT_PALETTE;}
 catch{return DEFAULT_PALETTE;}
}
export function applyHerLifePalette(name:string){
 const palette=isPaletteName(name)?palettes[name]:palettes[DEFAULT_PALETTE];
 const root=document.documentElement,dark=root.dataset.theme==='dark';
 const values:Record<string,string>={
  '--purple':dark?palette.soft:palette.accent,
  '--purple-strong':dark?'#f7f0f8':palette.deep,
  '--lavender':dark?'color-mix(in srgb, '+palette.accent+' 18%, '+palette.dark+')':palette.soft,
  '--ink':dark?'#f6f2f7':'#2d2931',
  '--muted':dark?'#c5bac9':'#726b78',
  '--surface':dark?'#28232c':'#ffffff',
  '--canvas':dark?palette.dark:palette.day,
  '--line':dark?'rgba(255,255,255,.14)':'rgba(71,49,76,.13)',
  '--shadow':dark?'0 14px 34px rgba(0,0,0,.17)':'0 12px 28px rgba(41,24,48,.055)',
  '--glass-fill':dark?'rgba(40,35,44,.95)':'rgba(255,255,255,.92)',
  '--glass-border':dark?'rgba(255,255,255,.12)':'rgba(255,255,255,.92)',
  '--glass-shadow':dark?'0 10px 28px rgba(0,0,0,.16)':'0 10px 30px rgba(41,24,48,.055)',
  '--theme-accent':palette.accent,
  '--theme-deep':palette.deep,
  '--theme-soft':palette.soft,
  '--theme-canvas':dark?palette.dark:palette.day,
 };
 for(const [key,value]of Object.entries(values))root.style.setProperty(key,value);
 root.dataset.palette=isPaletteName(name)?name:DEFAULT_PALETTE;
 const meta=document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
 if(meta)meta.content=dark?palette.dark:palette.accent;
}
export function installHerLifePalette(){
 const update=()=>applyHerLifePalette(getSavedPalette());
 update();
 const observer=new MutationObserver(update);
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 const onStorage=(event:StorageEvent)=>{if(event.key==='herlife-palette')update();};
 window.addEventListener('storage',onStorage);
 return()=>{observer.disconnect();window.removeEventListener('storage',onStorage);};
}
