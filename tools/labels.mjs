import { chromium } from '/tmp/t/node_modules/playwright-core/index.mjs';
import fs from 'fs';
const C={jowar:{band:'#f6b61e',ear:'#e2930b',seal:'#5b1646',ink:'#f9c63f',name:'Jowar',mr:'ज्वारी'},
 bajri:{band:'#b7d433',ear:'#8fb31c',seal:'#1f4a32',ink:'#d3ea62',name:'Bajri',mr:'बाजरी'},
 nachni:{band:'#c4246f',ear:'#9c1053',seal:'#fbd9e6',ink:'#8a0f4c',name:'Nachni',mr:'नाचणी'}};
const wob=[1,.97,1.02,.98,1.01,.97,1];const pts=wob.map((w,i)=>{const a=i/7*Math.PI*2-Math.PI/2;return[500+Math.cos(a)*496*w,500+Math.sin(a)*496*w]});
const to=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[a[0]+(b[0]-a[0])*90/l,a[1]+(b[1]-a[1])*90/l]};
const shape=pts.map((p,i)=>`${i?'L':'M'}${to(p,pts[(i+6)%7])}Q${p} ${to(p,pts[(i+1)%7])}`).join('')+'Z';
const anek=fs.readdirSync('/root/bhakri/node_modules/@fontsource-variable/anek-devanagari/files').find(f=>f.includes('devanagari-devanagari-wght-normal'));
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox','--allow-file-access-from-files']});
for(const [k,c] of Object.entries(C)){
 const ear=fs.readFileSync(`label/ear-${k}.svg`,'utf8');
 const inner=ear.replace(/<\/?svg[^>]*>/g,'');
 const css=`@font-face{font-family:M;src:url(Mahaputra.ttf)}@font-face{font-family:A;src:url(/root/bhakri/node_modules/@fontsource-variable/anek-devanagari/files/${anek});font-weight:100 900}@font-face{font-family:K;src:url(/root/bhakri/node_modules/@fontsource/mukta/files/mukta-latin-600-normal.woff2)}*{margin:0}body{background:transparent}`;
 let ears='';for(let i=0;i<26;i++)ears+=`<g transform="translate(${i*110-90} 310) ${i%2?'rotate(180 100 0)':''} scale(1.16) translate(-14 -235)">${inner}</g>`;
 fs.writeFileSync(`label/band.html`,`<style>${css}</style><svg width="2400" height="620" viewBox="0 0 2400 620"><rect width="2400" height="620" fill="${c.band}"/><g fill="${c.ear}">${ears}</g><path d="M0 14h2400M0 606h2400" stroke="${c.seal}" stroke-width="12"/></svg>`);
 fs.writeFileSync(`label/seal.html`,`<style>${css}</style><svg width="1000" height="1000" viewBox="0 0 1000 1000"><path d="${shape}" fill="${c.seal}"/><path d="${shape}" fill="none" stroke="${c.ink}" stroke-width="7" transform="translate(500 500) scale(.925) translate(-500 -500)"/>
 <g fill="${c.ink}" text-anchor="middle"><g transform="translate(438 88) scale(.62)">${inner}</g>
 <text x="500" y="500" font-family="M" font-size="172">Gharchi</text><text x="500" y="640" font-family="M" font-size="172">Bhakar</text>
 <path d="M250 690h500" stroke="${c.ink}" stroke-width="6"/>
 <text x="500" y="805" font-family="A" font-weight="750" font-size="112">${c.mr}</text><text x="500" y="880" font-family="K" font-size="60">${c.name} bhakri</text></g></svg>`);
 for(const [n,w,h] of [['band',2400,620],['seal',1000,1000]]){const p=await b.newPage({viewport:{width:w,height:h}});await p.goto(`file:///root/art/label/${n}.html`);await p.waitForTimeout(400);await p.screenshot({path:`tex/${n}-${k}.png`,omitBackground:true});await p.close()}
}
await b.close();
