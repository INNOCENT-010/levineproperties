import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {seed} from './data.js';

const root=path.dirname(fileURLToPath(import.meta.url));
const port=Number(process.env.PORT||4173);
const host=process.env.HOST||'127.0.0.1';
const dataDir=path.join(root,'data'),mediaDir=path.join(dataDir,'media'),listFile=path.join(dataDir,'listings.json');
fs.mkdirSync(mediaDir,{recursive:true});
if(!fs.existsSync(listFile))fs.writeFileSync(listFile,JSON.stringify(seed,null,2));
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=(res,status,value)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value))};
const listings=()=>JSON.parse(fs.readFileSync(listFile,'utf8'));
const safeWrite=items=>{let temp=listFile+'.tmp';fs.writeFileSync(temp,JSON.stringify(items,null,2));fs.renameSync(temp,listFile)};
const readBody=(req,limit)=>new Promise((resolve,reject)=>{let chunks=[],size=0;req.on('data',chunk=>{size+=chunk.length;if(size>limit){reject(new Error('Upload too large'));req.destroy()}else chunks.push(chunk)});req.on('end',()=>{try{resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))}catch{reject(new Error('Invalid JSON'))}});req.on('error',reject)});
const localWrite=req=>{let origin=req.headers.origin;if(!origin)return false;try{let u=new URL(origin);return ['localhost','127.0.0.1'].includes(u.hostname)&&u.port===String(port)}catch{return false}};

http.createServer(async(req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(pathname==='/api/listings'&&req.method==='GET')return json(res,200,listings());
  if(pathname.startsWith('/api/')&&req.method!=='GET'){
    // Local-only prototype. Production needs authenticated write endpoints.
    if(!localWrite(req))return json(res,403,{error:'Local editor only'});
    try{
      if(pathname==='/api/listings'&&req.method==='PUT'){
        const items=await readBody(req,1024*1024);
        if(!Array.isArray(items)||items.length>500||items.some(p=>!p.id||!p.slug||!p.name||!['stay','sale'].includes(p.type)||!Array.isArray(p.images)||p.images.length<1))return json(res,400,{error:'Invalid property data'});
        safeWrite(items);return json(res,200,{saved:items.length});
      }
      if(pathname==='/api/media'&&req.method==='POST'){
        const body=await readBody(req,9*1024*1024);
        const match=/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(body.data||'');
        if(!match)return json(res,400,{error:'Choose a JPG, PNG or WebP image'});
        const bytes=Buffer.from(match[2],'base64');
        if(bytes.length>8*1024*1024)return json(res,413,{error:'Each photo must be under 8 MB'});
        const ext=match[1]==='jpeg'?'jpg':match[1],name=crypto.randomUUID()+'.'+ext;
        fs.writeFileSync(path.join(mediaDir,name),bytes,{flag:'wx'});
        return json(res,201,{url:'/media/'+name});
      }
      return json(res,404,{error:'Unknown API route'});
    }catch(err){return json(res,400,{error:err.message||'Request failed'})}
  }
  if(pathname.startsWith('/api/'))return json(res,404,{error:'Unknown API route'});
  if(pathname.startsWith('/media/')){
    const filename=path.basename(pathname);
    if(filename!==pathname.slice(7)||!/^[a-f0-9-]+\.(jpg|png|webp)$/.test(filename)){res.writeHead(404);return res.end()}
    return fs.readFile(path.join(mediaDir,filename),(err,data)=>{if(err){res.writeHead(404);return res.end()}res.writeHead(200,{'Content-Type':mime[path.extname(filename)],'Cache-Control':'public, max-age=31536000, immutable'});res.end(data)});
  }
  const property=pathname.startsWith('/property/')?listings().find(p=>p.slug===pathname.split('/')[2]):null;
  const file=pathname==='/'||!pathname.includes('.')?'index.html':pathname.slice(1);
  if(!new Set(['index.html','app.js','admin-ui.js','data.js','style.css']).has(file)){res.writeHead(404);return res.end('Not found')}
  const target=path.resolve(root,file);
  if(!target.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(target,(err,data)=>{
    if(err){res.writeHead(404);return res.end('Not found')}
    if(file==='index.html'){
      const title=property?`${property.name} | Levine Properties`:'Levine Properties | Exceptional spaces, distinctive living';
      const description=property?`${property.location} | ${property.beds} bedrooms | ${property.type==='stay'?'Short let':'For sale'}. Enquire with Levine Properties.`:'Explore exceptional stays and homes for sale in Lagos.';
      const origin=process.env.PUBLIC_ORIGIN||`http://localhost:${port}`;
      const cover=property?.images[0]||seed[0].images[0];
      const imageUrl=cover.startsWith('/')?origin+cover:cover;
      const tags=`<title>${escape(title)}</title><meta name="description" content="${escape(description)}"><meta property="og:type" content="website"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${escape(origin+pathname)}"><meta property="og:image" content="${escape(imageUrl)}"><meta name="twitter:card" content="summary_large_image">`;
      data=Buffer.from(data.toString().replace('<!-- META -->',tags));
    }
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(data);
  });
}).listen(port,host,()=>console.log(`Levine Properties: http://${host}:${port}`));
