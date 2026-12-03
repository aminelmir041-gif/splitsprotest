const fs = require('node:fs');
const criticalCss = require('./critical-css.cjs');
const path = require('node:path');
const { minify } = require('html-minifier-terser');
const root = path.resolve('build');
const home = fs.readFileSync(path.join(root,'index.html'),'utf8');
const host = 'https://splitspro.com.au';
const prerendered = require('./prerendered.json');
function insertPrerender(html, route) {
  if (!prerendered[route]) return html;
  const root = /<div\s+id=(?:"root"|'root'|root)\s*>/i.exec(html);
  if (!root) throw new Error('React mount missing: '+route);
  const tags=/<\/?div\b[^>]*>/gi;
  tags.lastIndex=root.index+root[0].length;
  let depth=1, m;
  while((m=tags.exec(html))){depth+=m[0].startsWith('</')?-1:1;if(depth===0)break;}
  if (!m) throw new Error('Unclosed React mount: '+route);
  const serverMarkup=prerendered[route];
  const start=serverMarkup.indexOf('<div class="App">');
  if(start<0)throw new Error('SSR app markup missing: '+route);
  // React 19 hoists document metadata and image hints before the App; the
  // existing route-specific WordPress head already contains that metadata.
  return html.slice(0,root.index)+'<div id="root" data-sp-prerendered="true">'+serverMarkup.slice(start)+'</div>'+html.slice(tags.lastIndex);
}
const staging = 'https://splitspro-wordpress-preview.onrender.com';
const routeMeta = require('../src/lib/search-pages.json');
const suburbs = require('../src/lib/western-sydney-areas.json');
const areas = Object.fromEntries(suburbs.map(a=>['/air-conditioning/'+a.slug+'/',a]));
// Rinnai offer becomes a real page instead of a client-side redirect.
const rinnai = fs.readFileSync(path.join(root,'split-system-installation-sydney/index.html'),'utf8')
  .replace(/<h1[^>]*>[\s\S]*?<\/h1>/i,'<h1>Rinnai Split System <span class="chrome">Installation Sydney</span></h1>')
  .replace(/<title>[\s\S]*?<\/title>/i,'<title>Rinnai Split System Installation Sydney | SplitsPro</title>')
  .replaceAll(host+'/split-system-installation-sydney/',host+'/split-systems/rinnai-local-offer/');
fs.writeFileSync(path.join(root,'split-systems/rinnai-local-offer/index.html'),rinnai);
const router = fs.readFileSync('src/App.js','utf8');
for (const match of router.matchAll(/<Route path="(\/[^":*]*)"/g)) {
  const route=match[1].replace(/\/$/,'');
  if (!route) continue;
  const file=path.join(root,route,'index.html');
  if (!fs.existsSync(file)) { fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,home); }
}
const files=[];
function walk(dir){for(const ent of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,ent.name);if(ent.isDirectory())walk(p);else if(ent.name==='index.html')files.push(p);}}
walk(root);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const known = new Set(files.map(p=>'/'+path.relative(root,p).replace(/index\.html$/,'')));
const alias={'/workmanship-and-trust/':'/workmanship/','/deals/':'/aircon-deals/','/book-installation/':'/split-system-installation-sydney/','/secure-installation/':'/split-system-installation-sydney/','/split-systems/mitsubishi-electric/':'/split-systems/mitsubishi/','/split-systems/mitsubishi-heavy-industries/':'/split-systems/mitsubishi/'};
const copy = {
 '/': ['Planning an air conditioning installation','Compare supplied-and-installed split system and ducted options. We assess the room layout, windows, afternoon sun and insulation before recommending capacity. Your written quote identifies standard inclusions and any additional work before installation begins.'],
 '/split-systems/':['Choosing a split system','Compare room size, indoor and outdoor positioning, noise, efficiency and the installed price. A standard installation includes the equipment, labour, suitable pipework and electrical allowances; extra work is quoted before commencement.'],
 '/ducted/':['Planning a ducted system','A ducted system needs suitable roof access, a balanced return-air path, air distribution and an appropriate number of zones. Share the floor plan so we can discuss options and confirm a system design and price.'],
 '/cleaning/':['Air conditioner cleaning and care','Regular filter cleaning helps maintain air flow. If dust, odours or mould build up inside a split system, a professional deep clean can access the internal components. Ducted systems have different access and maintenance requirements.'],
 '/repairs/':['What to tell us about a fault','Share the make and model, the symptoms, any fault codes and when the issue occurs. A technician can assess the equipment and explain repair or replacement options.'],
 '/servicing/':['Maintaining performance','Service requirements depend on usage, dust, pets and the system type. Discuss any changes in noise, airflow, drainage or cooling performance when arranging maintenance.'],
 '/gallery/':['Inspect completed installations','Look at the indoor unit position, pipe covers, mounting and outdoor access. We plan the visible finish with the customer and check the installation before handover.'],
 '/reviews/':['Customer feedback','Our reviews reflect customer experiences with SplitsPro. Compare our installation photos, workmanship promise and written quote inclusions as well as reviews when choosing an installer.'],
 '/about/':['About SplitsPro','Based in Bass Hill, we service Sydney residential properties. Our approach focuses on measuring and planning the installation, explaining the scope and delivering a clean finish.'],
 '/contact/':['Discuss your installation','Tell us the suburb, system type, room size and whether an existing unit needs replacing. Photos of the room and outdoor access can help clarify the scope before a quote.'],
 '/service-areas/':['Sydney service coverage','SplitsPro is based in Bass Hill and services Western Sydney and other Sydney metropolitan areas. Select your location in the directory to see installation advice and compare options.'],
 '/faq/':['Questions before booking','Ask what the installed price includes, what can increase it, why the recommended capacity suits the room and how additional work is approved. Our advice is based on site conditions.'],
 '/aircon-deals/':['Compare complete installed offers','Choose the air conditioner and capacity, compare standard installation inclusions and confirm whether any extras apply. Installed prices depend on equipment availability and the property conditions.'],
 '/split-system-cleaning/':['Deep cleaning your split system','A professional clean can address internal build-up beyond the removable filters. Tell us the model and symptoms so we can explain the scope and arrange appropriate service.'],
 '/ducted-cleaning/':['Ducted system maintenance','A ducted clean involves assessing filter condition, accessible grilles and the equipment. Check manufacturer guidance and arrange inspection if there is persistent dust or reduced performance.'],
 '/payment-options/':['Payment options','Discuss your installation quote and available payment arrangements with SplitsPro before booking. Any terms or eligibility requirements must be confirmed.']
};
function clean(html,route){
  // Rewrite internal navigation to staging, keeping real image assets available.
  html=html.replace(/href=(["'])(https?:\/\/(?:www\.)?splitspro\.com\.au)?(\/[^"'<> ]*)\1/gi,(m,q,origin,p)=>{
    if(p.startsWith('//'))return m;
    const u=new URL(p,host);let r=u.pathname;if(!r.endsWith('/')&&!/\.[a-z0-9]+$/i.test(r))r+='/';
    if(alias[r])r=alias[r];
    if(known.has(r)||alias[r]||r==='/')return 'href='+q+r+u.search+u.hash+q;
    return 'href='+q+p+q;
  });
  html=html.replace(/<a\b([^>]*href=["']\/workmanship\/?(?:#[^"']*)?["'][^>]*)>([\s\S]*?)<\/a>/gi,(m,attrs,body)=>{
    const label=body.replace(/<[^>]*>/g,'').trim();
    if(label.length>4&&!/^(here|more|read more|learn more|click here)$/i.test(label))return m;
    return '<a'+attrs.replace(/\saria-label=["'][^"']*["']/gi,'')+' aria-label="View SplitsPro workmanship and installation standards">'+(label? 'View workmanship and installation standards':body)+'</a>';
  });
  // Fetch the responsive hero as early as the HTML, rather than waiting for React.
  if(route==='/'||areas[route]){
    // Use only the selected responsive asset and discover it before CSS and JS.
    html=html.replace(/<link\b[^>]*rel=["']?preload["']?[^>]*home-hero[^>]*>/gi,'');
    html=html.replace(/<head>/i,'<head><link rel="preload" as="image" href="/images/home-hero-mobile.webp" media="(max-width: 480px)" fetchpriority="high"><link rel="preload" as="image" href="/images/home-hero-900.webp" imagesrcset="/images/home-hero-900.webp 900w, /images/home-hero-1600.webp 1600w" imagesizes="100vw" media="(min-width: 481px)" fetchpriority="high">');
    const directoryCSS=fs.readFileSync(path.join(root,'local-directory.css'),'utf8');
    html=html.replace(/<link\b[^>]*href=["']?\/local-directory\.css["']?[^>]*>/gi,()=>'<style>'+directoryCSS+'</style>');
  }
  // All font files are served locally by the frontend build.
  if(/id=["']root["']/.test(html))html=html.replace(/<link\b[^>]*href=["']https:\/\/fonts\.(?:googleapis|gstatic)\.com[^"']*["'][^>]*>/gi,'');
  // Keep the preview from sending analytics to the production property.
  html=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,tag=>{
    return /googletagmanager|google-analytics|connect\.facebook\.net|posthog\.init|site-analytics\.js|analytics-config\.js|emergent-main\.js/.test(tag)?'':tag;
  });
  html=html.replace(/<iframe\b[^>]*googletagmanager[^>]*>[\s\S]*?<\/iframe>/gi,'');
  html=html.replace(/<meta\b[^>]*name=["']?robots["']?[^>]*>/gi,'');
  // Validate schema syntax and avoid ineligible self-serving review markup on local business entities.
  html=html.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,(tag,json)=>{
    try { const data=JSON.parse(json);const visit=x=>{if(!x||typeof x!=='object')return;if(Array.isArray(x)){x.forEach(visit);return;}if([].concat(x['@type']||[]).some(t=>['HVACBusiness','LocalBusiness','Organization'].includes(t)))delete x.aggregateRating;Object.values(x).forEach(visit);};visit(data);return '<script type="application/ld+json">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>'; }catch(e){return '';}
  });
  let title=html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||routeMeta[route]?.title||'SplitsPro';
  if (title.length>65 && /\s\|\s/.test(title)) {
    const compact=title.split(/\s\|\s/)[0]+' | SplitsPro';
    if(compact.length<title.length && compact.length<=65){html=html.replace(/<title[^>]*>[\s\S]*?<\/title>/i,()=>'<title>'+compact+'</title>');title=compact;}
  }
  // All staging pages are non-indexable; canonicals retain the original intended live URL.
  html=html.replace(/<link\b[^>]*rel=["']?canonical["']?[^>]*>/gi,'');
  html=html.replace(/<\/head>/i,()=>'<link rel="canonical" href="'+host+route+'"></head>');
  if(/id=["']root["']/.test(html)&&!areas[route]){
    const data=copy[route]|| (route.startsWith('/split-systems/')?['Compare the installed options','Check capacity, room conditions, model features, standard inclusions and any additional installation requirements. Compare the current supplied-and-installed catalogue and confirm the written scope before booking.']:null);
    if(data){const content='<section class="sp-wp-editorial" aria-label="Installation advice"><h2>'+esc(data[0])+'</h2><p>'+esc(data[1])+'</p><p><a href="/aircon-installation-guide/">Air conditioner sizing guide</a> · <a href="/aircon-quote-guide/">Installed price and quote guide</a> · <a href="/workmanship/">View SplitsPro workmanship standards</a></p></section>';html=html.replace(/<\/body>/i,()=>content+'</body>');}
  }
  // Preserve actual public offer pages, including a visible Rinnai H1.
  if(route==='/split-systems/rinnai-local-offer/'){html=html.replace(/<meta[^>]*property="og:title"[^>]*>/i,'<meta property="og:title" content="Rinnai Split System Installation Sydney | SplitsPro">');}
  return {html,title};
}
(async()=>{
 const entries=[];
 // Production React bundles are already minified; compress remaining shared static assets.
 for (const file of ["installed-prices.js","ducted/packages.js","local-directory.css"]) {
  const p=path.join(root,file);if(!fs.existsSync(p))continue;
  const input=fs.readFileSync(p,"utf8");const tag=file.endsWith(".js")?"script":"style";
  try{const out=await minify("<"+tag+">"+input+"</"+tag+">",{minifyJS:true,minifyCSS:true});const code=out.slice(tag.length+2,-tag.length-3);if(code.length>0&&code.length<input.length)fs.writeFileSync(p,code);}catch(e){console.warn("Preserving asset",file,e.message);}
 }
 for(const file of files.sort()){
  const route='/'+path.relative(root,file).replace(/index\.html$/,'');
  let {html,title}=clean(fs.readFileSync(file,'utf8'),route);
  try{html=await minify(html,{collapseWhitespace:false,removeComments:false,minifyCSS:true,minifyJS:true,keepClosingSlash:true});}catch(e){console.warn('Preserving original markup',route,e.message);}
  html=insertPrerender(html, route);
  if(route==='/' && prerendered[route]){
    // Paint the original hero immediately, while the complete cached stylesheet
    // loads in parallel for the lower sections and interactive components.
    html=html.replace(/<link\b[^>]*href=["']?(\/static\/css\/main\.[^"' >]+\.css)["']?[^>]*>/i,(tag,url)=>{
      if(!/rel=["']?stylesheet/i.test(tag))return tag;
      const css=fs.readFileSync(path.join(root,url),'utf8');
      const critical=criticalCss(css,prerendered[route]);
      if(critical.length>=css.length)return tag;
      console.log('Inline critical stylesheet: '+critical.length+' bytes; full '+css.length+' bytes');
      return '<style id="sp-critical-css">'+critical+'</style><link rel="preload" as="style" href="'+url+'" onload="this.onload=null;this.rel=\'stylesheet\'"><noscript>'+tag+'</noscript>';
    });
  }
  const head=html.match(/<head[^>]*>([\s\S]*?)<\/head>/i)?.[1]||'';
  const body=html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]||'';
  if(!body)continue;
  entries.push({route,title:title.replace(/&amp;/g,'&').replace(/&quot;/g,'"'),head,body});
 }
 // Keep all content and assets, while using WordPress as page storage and routing.
 entries.sort((a,b)=>a.route.split('/').length-b.route.split('/').length||a.route.localeCompare(b.route));
 fs.writeFileSync('wordpress-stage/pages.json',JSON.stringify(entries));
 console.log('Prepared '+entries.length+' WordPress pages, including '+entries.filter(p=>p.route.startsWith('/air-conditioning/')).length+' suburb pages.');
})();
