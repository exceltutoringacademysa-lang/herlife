import {describe,expect,it} from 'vitest';
import {DEFAULT_PALETTE,isPaletteName,palettes} from '../src/themeEngine';
describe('HerLife theme palettes',()=>{
 it('has a known default',()=>expect(isPaletteName(DEFAULT_PALETTE)).toBe(true));
 it('rejects invalid or inherited theme values',()=>{
  expect(isPaletteName('nonexistent')).toBe(false);
  expect(isPaletteName('__proto__')).toBe(false);
  expect(isPaletteName(null)).toBe(false);
 });
 it('has complete colour definitions for each option',()=>{
  for(const palette of Object.values(palettes)){
   expect(palette.label.length).toBeGreaterThan(0);
   for(const value of [palette.accent,palette.deep,palette.soft,palette.day,palette.dark])
    expect(value).toMatch(/^#[0-9a-fA-F]{6}$/);
  }
 });
});
