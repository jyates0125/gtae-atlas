#!/usr/bin/env node
'use strict';
// Read-only audit of built public output; no network or account access.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
function audit(root) {
  const read = name => fs.readFileSync(path.join(root,name),'utf8');
  const sitemap = read('sitemap.xml');
  const robots = read('robots.txt');
  const urls = [...sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(m=>new URL(m[1]));
  const issues = [], indexed = new Set();
  if (!urls.length) issues.push('Empty sitemap');
  const origins = new Set(urls.map(u=>u.origin));
  if(origins.size!==1) issues.push('Mixed sitemap origins');
  for(const u of urls) {
    if(u.protocol!=='https:' || u.search || u.hash) {issues.push('Invalid sitemap URL: '+u.href);continue;}
    const rel=u.pathname==='/'?'index.html':u.pathname.slice(1);
    if(!/^[a-zA-Z0-9_-]+\.html$/.test(rel)){issues.push('Unexpected sitemap route: '+u.href);continue;}
    if(indexed.has(rel)) issues.push('Duplicate sitemap route: '+rel);
    indexed.add(rel);
    if(!fs.existsSync(path.join(root,rel))){issues.push('Missing sitemap target: '+rel);continue;}
    const html=read(rel);
    if(!/<title>\s*[^<]+<\/title>/i.test(html)) issues.push('Missing title: '+rel);
    if(!/<meta\s+[^>]*name=["']description["'][^>]*content=["'][^"']+["']/i.test(html)) issues.push('Missing description: '+rel);
    const canonical=html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
    if(canonical && canonical[1]!==u.href) issues.push('Canonical mismatch: '+rel);
    if(!canonical) issues.push('Missing canonical: '+rel);
  }
  for(const origin of origins) if(!robots.split(/\r?\n/).some(line=>line.trim()==='Sitemap: '+origin+'/sitemap.xml')) issues.push('Robots sitemap mismatch: '+origin);
  const unlisted=fs.readdirSync(root).filter(n=>n.endsWith('.html')&&!indexed.has(n)).sort();
  return {origins:[...origins],indexed:indexed.size,issues,unlisted};
}
if(require.main===module){
  const result=audit(path.resolve(process.argv[2]||'public'));
  console.log(JSON.stringify(result,null,2));
  if(process.argv.includes('--strict')&&result.issues.length)process.exitCode=1;
}
module.exports={audit};
