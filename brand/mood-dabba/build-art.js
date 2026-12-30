const fs=require('fs');const {chromium}=require('playwright');
const F='node_modules/@fontsource/baloo-2/files/';
const b=n=>fs.readFileSync(F+n).toString('base64');
const css=`@font-face{font-family:B;font-weight:800;src:url(data:font/woff2;base64,${b('baloo-2-latin-800-normal.woff2')})}
@font-face{font-family:BD;font-weight:800;src:url(data:font/woff2;base64,${b('baloo-2-devanagari-800-normal.woff2')})}
*{margin:0}svg{display:block}text{font-family:B,BD;font-weight:800}`;
const C={hasi:'#FFB800',himmat:'#EF3E36',dum:'#12A672',kahani:'#2F8FEF',ink:'#24103F',jamun:'#4A1A8C',steel:'#F3EFE6'};
const face={
hasi:`<path d="M-46-22q14-20 28 0M18-22q14-20 28 0" class="l"/><path d="M-48 8H48Q44 58 0 58T-48 8Z" fill="#24103F"/><path d="M-26 46Q0 24 26 46 14 58 0 58T-26 46Z" fill="#FF7A8A"/>`,
himmat:`<path d="M-52-34L-18-20M52-34L18-20" class="l"/><circle cx="-30" cy="-4" r="10" fill="#24103F"/><circle cx="30" cy="-4" r="10" fill="#24103F"/><path d="M-30 34Q4 52 34 26" class="l"/>`,
dum:`<path d="M-48-10L-18-10M18-10L48-10" class="l"/><rect x="-40" y="16" width="80" height="30" rx="12" fill="#fff" stroke="#24103F" stroke-width="10"/><path d="M-14 18V44M14 18V44" stroke="#24103F" stroke-width="7"/><path d="M-66-38Q0-70 66-38L66-24Q0-54-66-24Z" fill="#fff" stroke="#24103F" stroke-width="7"/>`,
kahani:`<circle cx="-30" cy="-12" r="19" fill="#fff" stroke="#24103F" stroke-width="8"/><circle cx="30" cy="-12" r="19" fill="#fff" stroke="#24103F" stroke-width="8"/><circle cx="-27" cy="-15" r="8" fill="#24103F"/><circle cx="33" cy="-15" r="8" fill="#24103F"/><ellipse cx="0" cy="36" rx="14" ry="18" fill="#24103F"/>`};
const bowl=(k,x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/100})"><circle r="100" cy="8" fill="#1a0a30" opacity=".28"/><circle r="100" fill="#fff"/><circle r="100" fill="#C9C3D4"/><circle r="96" cx="-2" cy="-3" fill="#fff"/><circle r="86" fill="${C[k]}"/><path d="M-60-62A86 86 0 0 1 60-62 100 100 0 0 0-60-62Z" fill="#24103F" opacity=".18"/>${face[k]}</g>`;
const tin=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/360})"><circle r="360" cy="14" fill="#1a0a30" opacity=".35"/><circle r="360" fill="#CFC8DA"/><circle r="350" cx="-3" cy="-4" fill="#fff"/><circle r="326" fill="#E4DEEA"/><circle r="318" cy="6" fill="${C.steel}"/>${bowl('hasi',-133,-133,142)}${bowl('himmat',133,-133,142)}${bowl('dum',-133,133,142)}${bowl('kahani',133,133,142)}</g>`;
const st=`<style>.l{fill:none;stroke:#24103F;stroke-width:13;stroke-linecap:round}</style>`;
const svg=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${st}${s}</svg>`;
const logo=svg(800,800,`<rect width="800" height="800" fill="${C.jamun}"/>${tin(400,400,372)}`);
const mark=svg(300,300,tin(150,148,144));
const sq=[['hasi',150,190,150],['himmat',2390,220,170],['dum',560,90,95],['kahani',1960,130,110],['kahani',210,1260,175],['dum',2360,1240,150],['himmat',640,1330,105],['hasi',1900,1330,115],['kahani',1240,70,70],['hasi',1300,1370,72]];
const banner=svg(2560,1440,`<rect width="2560" height="1440" fill="${C.jamun}"/><path d="M0 0H2560V330Q1280 520 0 330Z" fill="#3B1273"/><path d="M0 1440H2560V1110Q1280 920 0 1110Z" fill="#3B1273"/>${sq.map(a=>bowl(...a)).join('')}
${bowl('hasi',120,720,120)}${bowl('himmat',375,720,120)}${bowl('dum',2185,720,120)}${bowl('kahani',2440,720,120)}
${tin(700,720,185)}<text x="925" y="735" font-size="205" fill="#fff" textLength="1090" lengthAdjust="spacingAndGlyphs">Mood Dabba</text>
<text x="932" y="838" font-size="78"><tspan fill="#FFC933">Hasi.</tspan><tspan fill="#FF8078" dx="22">Himmat.</tspan><tspan fill="#4FDDA6" dx="22">Dum.</tspan><tspan fill="#7FC0FF" dx="22">Kahani.</tspan></text>`);
const word=svg(1500,420,`<rect width="1500" height="420" fill="${C.jamun}"/>${tin(210,210,170)}<text x="420" y="282" font-size="205" fill="#fff" textLength="1020" lengthAdjust="spacingAndGlyphs">Mood Dabba</text>`);
(async()=>{const br=await chromium.launch();const p=await br.newPage();
const shot=async(n,s,w,h,t)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<style>${css}</style>${s}`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'out/'+n,omitBackground:!!t})};
await shot('mood-dabba-logo-800.png',logo,800,800);await shot('mood-dabba-watermark-300.png',mark,300,300,1);await shot('mood-dabba-banner-2560x1440.png',banner,2560,1440);await shot('mood-dabba-wordmark-1500x420.png',word,1500,420);
for(const k of ['hasi','himmat','dum','kahani'])await shot(`mood-${k}-400.png`,svg(400,400,bowl(k,200,196,190)),400,400,1);
// contact sheet incl. safe area + small sizes
const u=n=>'data:image/png;base64,'+fs.readFileSync('out/'+n).toString('base64');
await shot('../check.png',`<div style="position:relative;width:1280px;height:720px;background:url(${u('mood-dabba-banner-2560x1440.png')}) 0/100%"><i style="position:absolute;left:254px;top:254px;width:772px;height:212px;outline:2px solid lime"></i></div><div style="display:flex;gap:20px;align-items:center;padding:12px">${[260,98,48,32].map(s=>`<img src="${u('mood-dabba-logo-800.png')}" width=${s} style="border-radius:50%">`).join('')}</div>`,1280,1010);
await br.close()})();
