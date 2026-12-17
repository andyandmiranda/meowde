"use strict";
// Serves native-web/ the way the iOS app does: "/" is index.html, no Vercel rewrites, no network.
const http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..","..","native-web"),port=Number(process.env.PORT||4174);
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".json":"application/json",".wasm":"application/wasm",".zip":"application/zip",".whl":"application/zip",".webmanifest":"application/manifest+json"};
http.createServer((req,res)=>{
 try{
  let requested=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
  if(requested.endsWith("/"))requested+="index.html";
  const file=path.resolve(root,"."+requested);
  if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
  fs.readFile(file,(error,data)=>{res.writeHead(error?404:200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream","Cache-Control":"no-store"});res.end(error?"Not found":data);});
 }catch{res.writeHead(400);res.end();}
}).listen(port,"127.0.0.1",()=>console.log("Meowde native-web preview: http://127.0.0.1:"+port));
