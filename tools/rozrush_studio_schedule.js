// Fills and schedules private drafts in YouTube Studio. Paste into the Shorts list page
// (studio.youtube.com/channel/<id>/videos/short), then: Q=[rows]; IDS={'R-106':'<videoId>',...}; auto(); await H();
// Row: [id, title, line1, line2, series, nextTitle, '#tag', 'tag, tag', '5 Feb 2027', '06:30']  (drafts are named "R 106").
// Worked for R-016..R-105 on 2 Jan 2027. Background tabs are throttled: keep calling `await H()` (36 s each, 3 per batch).
window.sl=m=>new Promise(r=>setTimeout(r,m));
setInterval(()=>document.querySelectorAll('video').forEach(v=>{v.muted=true;v.pause()}),300);
window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),16); // the calendar needs frames when the tab is hidden
window.Q=window.Q||[];window.IDS=window.IDS||{};window.LOG=[];window.bad=false;window.running=false;
window.until=async(f,t=25000)=>{const e=Date.now()+t;while(Date.now()<e){try{const r=f();if(r)return r}catch(x){}await sl(250)}return null};
window.setv=(i,v)=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,v);for(const t of['input','change'])i.dispatchEvent(new Event(t,{bubbles:true,composed:true}))};
window.ent=i=>['keydown','keypress','keyup'].forEach(t=>i.dispatchEvent(new KeyboardEvent(t,{key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true,composed:true})));
window.vis=e=>e&&e.offsetParent!==null;
window.dlg=()=>document.querySelector('ytcp-uploads-dialog');
window.settx=async(el,t)=>{el.focus();await sl(150);const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r);document.execCommand('insertText',false,t);await sl(400)};
window.norm=s=>s.replace(/\u00a0/g,' ').replace(/\n{2,}/g,'\n').trim();
window.ck=e=>e&&(e.getAttribute('aria-checked')||(e.hasAttribute('checked')?'true':'false'));
window.openDraft=async id=>{history.pushState({},'',location.pathname+'?d=ud&udvid='+id);dispatchEvent(new PopStateEvent('popstate',{state:{}}));return until(()=>{const d=dlg();return d&&d.querySelectorAll('#textbox').length>1&&d.querySelector('#toggle-button')&&vis(d.querySelector('#textbox'))&&d})};
window.sdate=async(d,date)=>{const g=()=>d.querySelector('#datepicker-trigger').innerText.trim();const[dd,mm,yy]=date.split(' ');
 for(let k=0;k<5&&g()!==date;k++){const open=()=>[...document.querySelectorAll('.calendar-month')].find(vis);if(!open()){d.querySelector('#datepicker-trigger').click();await until(open,5000)}await sl(600);
  const M=[...document.querySelectorAll('.calendar-month')].find(m=>m.innerText.toUpperCase().includes(mm.toUpperCase()+' '+yy));const c=M&&[...M.querySelectorAll('.calendar-day')].find(x=>x.innerText.trim()===dd);
  if(c){c.scrollIntoView({block:'center'});await sl(200);c.click()}await sl(1000)}return g()===date};
window.tin=d=>[...d.querySelectorAll('ytcp-datetime-picker input')].find(vis);
window.stime=async(d,t)=>{for(let k=0;k<4&&tin(d)?.value!==t;k++){const i=tin(d);if(!i){await sl(800);continue}i.blur();await sl(300);i.click();i.focus();const it=await until(()=>[...document.querySelectorAll('tp-yt-paper-item')].filter(vis).find(x=>x.innerText.trim()===t),4000);if(it){it.click();await sl(900)}}return tin(d)?.value===t};
window.one=async([id,T,a,b,ser,nx,h,G,date,time])=>{
 const D=[a,b,'','Series: '+ser].concat(nx?['Next story: '+nx+'.']:[]).concat(['','A new story at 8 AM, 1 PM and 8 PM US Eastern time.','New videos every day on RozRush.',h+' #storytime #shorts']).join('\n');
 const d=await openDraft(IDS[id]);if(!d)return id+' no dialog';await sl(1200);
 const tb=d.querySelectorAll('#textbox');const cur=tb[0].innerText.trim();if(cur.replace('-',' ')!==id.replace('-',' ')&&cur!==T)return id+' wrong draft '+cur;
 const alt=()=>d.querySelector('[name=VIDEO_HAS_ALTERED_CONTENT_NO]');if(!vis(alt())){d.querySelector('#toggle-button').click();await until(()=>vis(alt()),8000)}
 await settx(tb[0],T);await settx(tb[1],D);d.querySelector('[name=VIDEO_MADE_FOR_KIDS_MFK]').click();await sl(300);alt().click();await sl(300);
 const lk=[...d.querySelectorAll('ytcp-checkbox-lit')].find(x=>/how many viewers like/i.test(x.innerText+(x.getAttribute('aria-label')||'')+(x.parentElement?.innerText||'')));const lc=lk&&(lk.querySelector('[role=checkbox],#checkbox')||lk);if(ck(lc)==='true')lc.click();await sl(300);
 const ti=d.querySelector('#tags-container input')||[...d.querySelectorAll('input')].find(x=>/tag/i.test((x.getAttribute('aria-label')||'')+(x.placeholder||'')));if(!ti)return id+' no tag input';setv(ti,G);ent(ti);await sl(500);
 await until(()=>/saved as private/i.test(d.innerText)&&!/saving/i.test(d.innerText),15000);await sl(700);
 const chk=[ck(d.querySelector('[name=VIDEO_MADE_FOR_KIDS_MFK]')),ck(alt()),ck(lc),tb[0].innerText.trim()===T,norm(tb[1].innerText)===norm(D)];if(chk.join()!=='true,true,false,true,true')return id+' CHECK '+chk;
 for(let i=0;i<3;i++){d.querySelector('#next-button').click();await sl(1200)}
 const ex=await until(()=>vis(d.querySelector('#second-container-expand-button'))&&d.querySelector('#second-container-expand-button'),8000);if(!ex)return id+' no schedule section';ex.click();await sl(900);
 if(!await sdate(d,date))return id+' date';if(!await stime(d,time))return id+' time';await until(()=>/no issues found/i.test(d.innerText),60000);
 const s=[d.querySelector('#datepicker-trigger').innerText.trim(),tin(d).value,d.querySelector('#done-button').innerText.trim()].join(' | ');
 if(s!==[date,time,'Schedule'].join(' | ')||!/no issues found/i.test(d.innerText)||!d.innerText.includes(T))return id+' STOP '+s;
 d.querySelector('#done-button').click();const cl=await until(()=>[...document.querySelectorAll('ytcp-button')].find(x=>vis(x)&&x.innerText.trim()==='Close'),25000);
 const msg=(document.body.innerText.match(/set to public on[^\n]*/i)||['no msg'])[0];if(cl)cl.click();await sl(2000);return id+' OK '+s+' | '+msg};
window.auto=async()=>{running=true;while(Q.length&&!bad){const r=await one(Q[0]);LOG.push(r);if(/ OK .*set to public on/.test(r))Q.shift();else bad=true}running=false};
window.H=async()=>{const t=Date.now();while(Date.now()-t<36000&&running)await sl(500);return LOG.length+' '+(LOG.at(-1)||'').slice(-60)+' '+bad};
