import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const official='https://portalunico.siscomex.gov.br/classif/api/publico/nomenclatura/download/json';
let cache, updated=0;
const reply=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');
 if(u.pathname==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(await readFile(new URL('./index.html',import.meta.url)))}
 if(u.pathname==='/api/ncm'){
 const n=u.searchParams.get('ncm');if(!/^\d{8}$/.test(n))return reply(res,400,{error:'NCM inválida'});
 if(!cache||Date.now()-updated>86400000){const r=await fetch(official,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('Classif indisponível');const j=await r.json();cache=Array.isArray(j)?j:j.Nomenclaturas;if(!Array.isArray(cache))throw Error('Formato Classif inesperado');updated=Date.now()}
 const item=cache.find(x=>String(x.Codigo??x.codigo??'').replace(/\D/g,'')===n);return reply(res,item?200:404,item?{description:item.Descricao??item.descricao,source:official}:{error:'NCM não encontrada'})}
 if(u.pathname==='/api/tax'&&req.method==='POST'){
 let raw='';for await(const c of req){raw+=c;if(raw.length>10000)return reply(res,413,{error:'Pedido muito grande'})}const x=JSON.parse(raw);if(!/^\d{8}$/.test(x.ncm)||! /^(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$/.test(x.uf)||!Number.isFinite(x.va)||x.va<=0||!Number.isFinite(x.fx)||x.fx<=0||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||![x.siscomex,x.afrmm,x.other].every(v=>Number.isFinite(v)&&v>=0))return reply(res,400,{error:'Confira os dados da operação'});
 const token=process.env['TF_TOKEN_'+x.uf];if(!token)return reply(res,503,{error:'Credencial TF Fiscal da empresa importadora nesta UF não configurada. Não é possível consultar alíquotas automaticamente.'});
 const path='/api/tax/import',timestamp=String(Math.floor(Date.now()/1000));const body=JSON.stringify({data_registro:x.date,taxa_cambio:x.fx,uf_desembaraco:x.port,despesas:{siscomex:x.siscomex,afrmm:x.afrmm,outras_aduaneiras:x.other},itens:[{ncm:x.ncm,valor_aduaneiro:x.va,finalidade:'revenda'}],detalhado:true});const sign=createHash('md5').update(token+path+body+timestamp).digest('hex');const r=await fetch('https://api.tffiscal.com'+path,{method:'POST',headers:{'Content-Type':'application/json',token,sign,timestamp},body,signal:AbortSignal.timeout(30000)});if(!r.ok)return reply(res,502,{error:'TF Fiscal recusou a consulta: HTTP '+r.status});return reply(res,200,{source:'TF Fiscal',data:await r.json()});}
 return reply(res,404,{error:'Não encontrado'});
 }catch(e){return reply(res,502,{error:'Consulta indisponível ou resposta inválida'})}}).listen(process.env.PORT||3000,'127.0.0.1');
