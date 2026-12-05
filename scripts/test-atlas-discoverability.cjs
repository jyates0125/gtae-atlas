'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {audit}=require('./audit-atlas-discoverability.cjs');
const origin='https://gtae.elariostudios.com';
function fixture(t, routes=['/'], html='<title>GTAE</title><meta name="description" content="Explore GTA"><link rel="canonical" href="'+origin+'/">'){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-audit-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const put=(name,value)=>fs.writeFileSync(path.join(root,name),value);
 put('sitemap.xml','<urlset>'+routes.map(r=>'<url><loc>'+origin+r+'</loc></url>').join('')+'</urlset>');
 put('robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
 put('index.html',html);
 return {root,put};
}
test('valid homepage and informational unlisted page',t=>{
 const {root,put}=fixture(t);put('account.html','private');
 assert.deepEqual(audit(root),{origins:[origin],indexed:1,issues:[],unlisted:['account.html']});
});
test('duplicate and missing targets are reported',t=>{
 const {root}=fixture(t,['/','/','/missing.html']);
 assert.deepEqual(audit(root).issues,['Duplicate sitemap route: index.html','Missing sitemap target: missing.html']);
});
test('missing metadata and robots mismatch are reported',t=>{
 const {root,put}=fixture(t,['/'],'<html></html>');put('robots.txt','User-agent: *');
 assert.deepEqual(audit(root).issues,['Missing title: index.html','Missing description: index.html','Missing canonical: index.html','Robots sitemap mismatch: '+origin]);
});
test('query and nested routes are rejected',t=>{
 const {root}=fixture(t,['/','/index.html?x=1','/nested/page.html']);
 assert.equal(audit(root).issues.length,2);
 assert.equal(audit(root).indexed,1);
});
