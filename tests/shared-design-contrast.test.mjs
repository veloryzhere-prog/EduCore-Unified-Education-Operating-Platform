import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const css=readFileSync(new URL('../src/app/design-refresh.css',import.meta.url),'utf8');
const root=css.match(/:root\s*\{([^}]+)\}/)?.[1] ?? '';
function token(name){
  const value=root.match(new RegExp('--ec-'+name+':\\s*(#[0-9a-f]{6})\\s*;','i'))?.[1];
  assert.ok(value,'Missing shared color token: '+name);
  return value;
}
function luminance(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b;
}
function contrast(a,b){
  const [dark,light]=[luminance(a),luminance(b)].sort((x,y)=>x-y);
  return (light+.05)/(dark+.05);
}
test('shared normal-size text meets WCAG AA contrast on core surfaces',()=>{
  for(const fg of ['ink','muted'])for(const bg of ['bg','surface','surface-muted']){
    assert.ok(contrast(token(fg),token(bg))>=4.5,fg+' on '+bg+' must reach 4.5:1');
  }
});
