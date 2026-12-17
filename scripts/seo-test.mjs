import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
const root = join(process.cwd(), 'dist');
async function files(dir) { const entries = await readdir(dir,{withFileTypes:true}); const result=[]; for (const e of entries) { const p=join(dir,e.name); if(e.isDirectory()) result.push(...await files(p)); else result.push(p); } return result; }
const all = await files(root); const pages = all.filter(p=>p.endsWith('.html') && !p.endsWith('404.html') && !p.startsWith(join(root,'contabil')) && !p.startsWith(join(root,'sites'))); const titles=new Map(); let errors=[];
for (const file of pages) { const html=await readFile(file,'utf8'); const rel=file.slice(root.length).replace(/\/index.html$/,'/'); const required=[[/<html lang="pt-BR">/,'lang pt-BR'],[/<title>[^<]+<\/title>/,'title'],[/<meta\s+name="description"\s+content="[^"]+"\s*>|<meta\s+name="description"[\s\S]*?content="[^"]+"\s*>/,'description'],[/<link rel="canonical" href="https:\/\/curupirasoftware\.com[^\"]+">/,'canonical'],[/<h1[^>]*>[^<]+<\/h1>/,'H1'],[/property="og:title"/,'OG title'],[/property="og:image"/,'OG image'],[/name="twitter:card"/,'Twitter card'],[/application\/ld\+json/,'JSON-LD'],[/href="\/"/,'home link']]; for(const [regex,name] of required) if(!regex.test(html)) errors.push(`${rel}: missing ${name}`); if((html.match(/<h1[\s>]/g)||[]).length!==1) errors.push(`${rel}: expected exactly one H1`); for(const match of html.matchAll(/<a\b[^>]*\bhref="(\/[^"]*)"/g)){const href=match[1].split('#')[0].split('?')[0]; const target=href==='/'?join(root,'index.html'):join(root,href.slice(1),'index.html'); try{await readFile(target,'utf8');}catch{errors.push(`${rel}: broken internal link ${href}`);}} if(!/noindex,follow/.test(html)){const title=html.match(/<title>([^<]+)<\/title>/)?.[1]; if(titles.has(title)) errors.push(`${rel}: duplicate title with ${titles.get(title)}`); else titles.set(title,rel); for(const block of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)){try{JSON.parse(block[1]);}catch{errors.push(`${rel}: invalid JSON-LD`);}}}}
const sitemap=await readFile(join(root,'sitemap.xml'),'utf8'); for(const [,route] of titles) if(!sitemap.includes(`https://curupirasoftware.com${route}`)) errors.push(`${route}: absent from sitemap`); for(const file of pages){const html=await readFile(file,'utf8');const route=file.slice(root.length).replace(/\/index.html$/,'/');if(/noindex,follow/.test(html)&&sitemap.includes(`https://curupirasoftware.com${route}`))errors.push(`${route}: noindex URL in sitemap`);} for(const name of ['robots.txt','sitemap.xml','llms.txt','feed.xml','styles.css']) { try { await readFile(join(root,name),'utf8'); } catch { errors.push(`missing ${name}`); } }
if (await readFile(join(process.cwd(),'sitemap.xml'),'utf8') !== sitemap) errors.push('root sitemap.xml differs from generated sitemap');
const contabil = await readFile(join(root,'contabil','index.html'),'utf8');
for (const [regex, name] of [[/<html lang="pt-BR">/,'lang pt-BR'], [/<title>[^<]+<\/title>/,'title'], [/<meta name="description" content="[^"]+">/,'description'], [/<link rel="canonical" href="https:\/\/contabil\.curupirasoftware\.com\/">/,'canonical'], [/<h1[^>]*>[^<]+/,'H1'], [/application\/ld\+json/,'JSON-LD']]) if(!regex.test(contabil)) errors.push(`/contabil/: missing ${name}`);
if (!contabil.includes('https://curupirasoftware.com/#organization')) errors.push('/contabil/: organization is not linked to the canonical entity');
for (const name of ['robots.txt','sitemap.xml','llms.txt']) { try { await readFile(join(root,'contabil',name),'utf8'); } catch { errors.push(`/contabil/: missing ${name}`); } }
const sites = await readFile(join(root,'sites','index.html'),'utf8');
for (const [regex, name] of [[/<html lang="pt-BR">/,'lang pt-BR'], [/<title>[^<]+<\/title>/,'title'], [/<meta name="description" content="[^"]+">/,'description'], [/<link rel="canonical" href="https:\/\/sites\.curupirasoftware\.com\/">/,'canonical'], [/<h1[^>]*>[^<]+/,'H1'], [/application\/ld\+json/,'JSON-LD'], [/https:\/\/psilauraribeiro\.com\//,'Laura Ribeiro'], [/https:\/\/guilherme-paes-portfolio\.winter-alisson\.workers\.dev\//,'Guilherme Paes'], [/https:\/\/viddaviagens\.com\.br\//,'Vidda Agência de Viagens']]) if(!regex.test(sites)) errors.push(`/sites/: missing ${name}`);
if (!sites.includes('https://curupirasoftware.com/#organization')) errors.push('/sites/: organization is not linked to the canonical entity');
for (const name of ['robots.txt','sitemap.xml','llms.txt']) { try { await readFile(join(root,'sites',name),'utf8'); } catch { errors.push(`/sites/: missing ${name}`); } }
const indexableRoutes = new Set(titles.values());
const descriptions = new Map();
for (const file of pages) {
  const html = await readFile(file,'utf8');
  const route = file.slice(root.length).replace(/\/index.html$/,'/');
  const description = html.match(/<meta\s+name="description"\s+content="([^"]+)"/)?.[1];
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!description) errors.push(`${route}: missing meta description`);
  else if (descriptions.has(description)) errors.push(`${route}: duplicate description with ${descriptions.get(description)}`);
  else descriptions.set(description,route);
  if (canonical !== `https://curupirasoftware.com${route}`) errors.push(`${route}: canonical does not match route`);
}
const sitemapLocs = [...sitemap.matchAll(/<loc>(https:\/\/curupirasoftware\.com[^<]*)<\/loc>/g)].map(([,loc])=>loc);
if (!sitemap.startsWith('<?xml') || !sitemap.includes('</urlset>')) errors.push('sitemap.xml: invalid XML document');
if (new Set(sitemapLocs).size !== sitemapLocs.length) errors.push('sitemap.xml: duplicate URLs');
if (sitemapLocs.length !== titles.size) errors.push(`sitemap.xml: expected ${titles.size} URLs, got ${sitemapLocs.length}`);
for (const loc of sitemapLocs) {
  const route = new URL(loc).pathname;
  if (!indexableRoutes.has(route)) errors.push(`sitemap.xml: URL is not indexable: ${route}`);
}
if (sitemap.includes('<lastmod>') || sitemap.includes('<priority>') || sitemap.includes('<changefreq>')) errors.push('sitemap.xml: contains unsupported or unmaintained hints');
const robots = await readFile(join(root,'robots.txt'),'utf8');
if (!robots.includes(`Sitemap: https://curupirasoftware.com/sitemap.xml`)) errors.push('robots.txt: canonical sitemap is missing');
if (/Disallow:\s*\/$/m.test(robots)) errors.push('robots.txt: blocks the whole site');
const llms = await readFile(join(root,'llms.txt'),'utf8');
for (const path of ['/servicos/setor-de-software-terceirizado/','/cases/','https://contabil.curupirasoftware.com/','https://sites.curupirasoftware.com/']) if (!llms.includes(path)) errors.push(`llms.txt: missing ${path}`);
for (const file of pages) {
  const html = await readFile(file,'utf8');
  const rel = file.slice(root.length).replace(/\/index.html$/,'/');
  for (const img of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt=/.test(img[0]) || !/\bwidth=/.test(img[0]) || !/\bheight=/.test(img[0])) errors.push(`${rel}: image is missing alt text or intrinsic dimensions`);
  for (const [,block] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    const data = JSON.parse(block);
    if (data['@type'] === 'BreadcrumbList' && (!data.itemListElement?.length || data.itemListElement.some((item)=>!item.name || !item.item || !item.position))) errors.push(`${rel}: BreadcrumbList has incomplete items`);
  }
  for (const [,attributes,source] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/type="application\/ld\+json"/.test(attributes) || !source.trim()) continue;
    try { new Function(source); } catch { errors.push(`${rel}: invalid inline JavaScript`); }
  }
}
const home = await readFile(join(root,'index.html'),'utf8');
if (!home.includes('software house de Juiz de Fora') || !home.includes('setor de software terceirizado')) errors.push('/: missing direct business and category description');
if (!home.includes("trackEvent('generate_lead'") || !home.includes("trackEvent('lead_form_error'")) errors.push('/: lead event instrumentation is incomplete');
if (!home.includes('leadSubmitting')) errors.push('/: successful lead submission is not deduplicated');
if (!home.includes('name="website"') || !home.includes('aria-live="polite"')) errors.push('/: lead form honeypot or accessible status is missing');
if (!indexableRoutes.has('/servicos/setor-de-software-terceirizado/')) errors.push('missing indexable service pillar');
const caseHub = await readFile(join(root,'cases','index.html'),'utf8');
for (const host of ['contabil.curupirasoftware.com','sites.curupirasoftware.com']) if (!caseHub.includes(host)) errors.push(`/cases/: missing portfolio link to ${host}`);
if(errors.length){console.error(errors.join('\n'));process.exit(1);} console.log(`SEO checks passed for ${titles.size} indexable pages.`);
