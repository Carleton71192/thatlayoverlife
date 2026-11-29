// CLS probe: node clsprobe.cjs RUN_CJS PAGES CSS page width n
const { chromium } = require('playwright'); const fs=require('fs');
const [RUN,PAGES,CSS,page,w,n,vers]=process.argv.slice(2);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const run=fs.readFileSync(RUN,'utf8'); const m=/function stub\(cf, save\) \{\n  return `([\s\S]*?)`;\n\}/.exec(run);
const st=eval('(cf,save)=>`'+m[1]+'`')({name:'Test Member','home-base':'Lisbon, Portugal',visibility:'public','list-expats':'false'},'ok');
let loads=0;
for(let i=0;i<+n;i++) for (const ver of (vers||'before,after').split(',')){
const c=await b.newContext({viewport:{width:+w,height:+w<500?844:900},isMobile:+w<500,hasTouch:+w<500});
await c.addInitScript(`window.__s=[];new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__s.push([Math.round(e.startTime),+e.value.toFixed(4),(e.sources||[]).map(s=>{const n=s.node;return n&&n.nodeType===1?(n.tagName+'.'+(n.className||'')+'#'+(n.id||'')+'['+(n.getAttribute('data-ep')||n.getAttribute('data-tll-x')||'')+']').slice(0,70):String(n&&n.nodeName)}).slice(0,3)])}).observe({type:'layout-shift',buffered:true});`);
if(page!=='for-expats-anon') await c.addInitScript(st);
await c.route('**/*',async r=>{const u=new URL(r.request().url());if(r.request().method()!=='GET')return r.abort();
 if(u.host==='www.thatlayover.life'&&r.request().resourceType()==='document'){loads++;return r.fulfill({status:200,contentType:'text/html',body:fs.readFileSync(PAGES+'/'+page.replace('-anon','')+'.'+ver+'.html')});}
 if(/webflow\.shared/.test(u.pathname))return r.fulfill({status:200,contentType:'text/css',body:fs.readFileSync(CSS)});
 if(u.pathname==='/expats-map')return r.fulfill({status:200,contentType:'application/json',body:'{"v":1,"expats":[],"countries":{}}'});
 if(/(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)$/.test(u.host))return r.continue();return r.abort();});
const p=await c.newPage();await p.goto('https://www.thatlayover.life/'+page.replace('-anon',''),{waitUntil:'load'});await p.waitForTimeout(4000);
const s=await p.evaluate(()=>window.__s);console.log(ver,i,s.reduce((a,x)=>a+x[1],0).toFixed(4),JSON.stringify(s.filter(x=>x[1]>0.001)));await c.close();}
console.log('loads',loads);await b.close();})();
