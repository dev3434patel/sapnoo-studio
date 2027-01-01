const fs=require('fs');const {chromium}=require('playwright');
const f=(n,p)=>`@font-face{font-family:${n};src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${p}/files/${p}-latin-400-normal.woff2`).toString('base64')})}`;
const css=f('BW','bowlby-one')+f('DG','dela-gothic-one')+f('RM','rubik-mono-one')+f('LL','lilita-one')+'*{margin:0}svg{display:block}';
const OUT=process.argv[3]||'./';const NAME=process.argv[2]||'RozRiot';const [n1,n2]=[NAME.slice(0,3),NAME.slice(3)];
const TAG='Shorts. Gaming. Stories. New daily.';
const burst=(r1,r2,n,fill)=>{let p='';for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,r=i%2?r2:r1;p+=(i?'L':'M')+(r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1)}return `<path d="${p}Z" fill="${fill}" stroke-linejoin="round"/>`};
const T=(t,x,y,s,font,fill,o='')=>`<text x="${x}" y="${y}" font-size="${s}" font-family="${font}" fill="${fill}" ${o}>${t}</text>`;
const mid='text-anchor="middle"';
const play=(x,y,s,c)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M-40-56Q-40-72-26-64L58-10Q70 0 58 10L-26 64Q-40 72-40 56Z" fill="${c}"/>`;
// each: bg colour, mark centred at 0,0 inside radius 360, banner decoration, wordmark
const O={
play:{bg:'#5B2BE0',mark:`<path d="M-190 270V-190Q-190-270-110-270H60A170 170 0 0 1 130 55L232 270H60L-20 90H-30V270Z" fill="#fff"/>${play(25,-98,1.05,'#FF4F8B')}`,
 deco:`<path d="M0 1440L900 0H1180L280 1440Z" fill="#6D3DF0"/><path d="M1700 1440L2600 0H2900L1980 1440Z" fill="#6D3DF0"/>${[[170,720,1.5],[2390,720,1.5],[420,180,1],[2100,1250,1.2],[1250,140,.7],[900,1290,.8]].map(a=>play(...a,'#FF4F8B')).join('')}`,
 font:'LL',size:250,c1:'#fff',c2:'#FFB3CF',tag:'#fff'},
burst:{bg:'#FFD21F',mark:`<g transform="translate(10 14)">${burst(345,262,14,'#111')}</g>${burst(335,254,14,'#FF5A1F')}<g transform="rotate(-8)">${T('RR',0,92,262,'BW','#111',mid+' transform="translate(10 10)"')}${T('RR',0,92,262,'BW','#fff',mid+' stroke="#111" stroke-width="16" paint-order="stroke"')}</g>`,
 deco:`${Array.from({length:24},(_,i)=>`<path d="M1280 720L${1280+2400*Math.cos(i*Math.PI/12)} ${720+2400*Math.sin(i*Math.PI/12)}L${1280+2400*Math.cos(i*Math.PI/12+.13)} ${720+2400*Math.sin(i*Math.PI/12+.13)}Z" fill="#FFC400"/>`).join('')}${[[150,720,.42],[2410,720,.42],[330,230,.5],[2200,1230,.55]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">${burst(335,254,14,'#111')}${burst(300,226,14,'#FF5A1F')}</g>`).join('')}`,
 font:'BW',size:200,c1:'#111',c2:'#F0440A',tag:'#111'},
calendar:{bg:'#0A6CFF',mark:`<rect x="-228" y="-205" width="476" height="470" rx="62" fill="#053A96"/><rect x="-240" y="-222" width="476" height="470" rx="62" fill="#fff"/><path d="M-240-82V-160Q-240-222-178-222H174Q236-222 236-160V-82Z" fill="#FFCB05"/><g fill="#0B1E4A"><rect x="-148" y="-280" width="44" height="120" rx="22"/><rect x="100" y="-280" width="44" height="120" rx="22"/></g>${T('R',-62,210,330,'DG','#0B1E4A',mid)}${play(140,92,.95,'#FF3D6E')}`,
 deco:`<g fill="#1F7BFF">${Array.from({length:7*13},(_,i)=>`<rect x="${20+(i%13)*196}" y="${40+Math.floor(i/13)*196}" width="168" height="168" rx="26"/>`).join('')}</g>${[[1,3,'#FFCB05'],[11,3,'#FF3D6E'],[2,1,'#fff'],[9,5,'#FFCB05'],[10,1,'#FF3D6E'],[3,6,'#FFCB05']].map(([c,r,k])=>`<rect x="${20+c*196}" y="${40+r*196}" width="168" height="168" rx="26" fill="${k}"/>`).join('')}<rect x="490" y="500" width="1580" height="440" rx="40" fill="#0A6CFF"/>`,
 font:'DG',size:205,c1:'#fff',c2:'#FFCB05',tag:'#fff'},
glitch:{bg:'#101114',mark:`<g transform="skewX(-8)">${T('RR',-14,118,330,'RM','#FF2E93',mid+' textLength="560" lengthAdjust="spacingAndGlyphs"')}${T('RR',14,132,330,'RM','#18E0FF',mid+' textLength="560" lengthAdjust="spacingAndGlyphs"')}${T('RR',0,125,330,'RM','#fff',mid+' textLength="560" lengthAdjust="spacingAndGlyphs"')}</g><g fill="#101114"><rect x="-330" y="-62" width="660" height="13"/><rect x="-330" y="42" width="660" height="9"/></g><rect x="-250" y="-206" width="210" height="24" fill="#FF2E93"/><rect x="60" y="206" width="210" height="24" fill="#18E0FF"/>`,
 deco:`${Array.from({length:30},(_,i)=>`<rect x="${(i*733)%2500}" y="${(i*i*37+i*131)%1440}" width="${90+(i*97)%420}" height="${10+(i*7)%22}" fill="${i%2?'#FF2E93':'#18E0FF'}"/>`).join('')}<rect x="480" y="490" width="1600" height="460" fill="#101114"/>`,
 font:'RM',size:150,c1:'#fff',c2:'#18E0FF',tag:'#fff'}};
const svg=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage();const u=n=>'data:image/png;base64,'+fs.readFileSync(OUT+n).toString('base64');
const shot=async(path,s,w,h)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<style>${css}</style>${s}`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path})};
let cells='';let i=0;for(const[k,o]of Object.entries(O)){const L='ABCD'[i++];const ln=`${L}-${k}-logo-800.png`,bn=`${L}-${k}-banner-2560x1440.png`;
await shot(OUT+ln,svg(800,800,`<rect width="800" height="800" fill="${o.bg}"/><g transform="translate(400 400)">${o.mark}</g>`),800,800);
await shot(OUT+bn,svg(2560,1440,`<rect width="2560" height="1440" fill="${o.bg}"/>${o.deco}<g transform="translate(715 720) scale(.53)">${o.mark}</g><text x="935" y="765" font-size="${o.size}" font-family="${o.font}" textLength="1060" lengthAdjust="spacingAndGlyphs"><tspan fill="${o.c1}">${n1}</tspan><tspan fill="${o.c2}">${n2}</tspan></text>${T(TAG,940,865,60,'LL',o.tag,'textLength="1050" lengthAdjust="spacingAndGlyphs"')}`),2560,1440);
cells+=`<div style="display:flex;gap:22px;align-items:center"><b style="font:64px LL;width:50px">${L}</b><img src="${u(ln)}" width=230 style="border-radius:50%"><div><div style="width:1180px;height:195px;background:url(${u(bn)}) center/1180px auto"></div></div><img src="${u(ln)}" width=98 style="border-radius:50%"><img src="${u(ln)}" width=40 style="border-radius:50%"></div>`}
await shot(OUT+'all-options.png',`<div style="background:#fff;padding:26px;display:grid;gap:26px">${cells}</div>`,1800,1090);
await b.close()})();
