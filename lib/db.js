import {promises as fs} from "fs";
import path from "path";
import {MongoClient} from "mongodb";

// If MONGODB_URI is set (production / Vercel) data lives in MongoDB Atlas.
// Otherwise it falls back to local JSON files in /data (development).
const URI=process.env.MONGODB_URI;
const g=globalThis;
g.__glowLock=g.__glowLock||Promise.resolve();

/* ---------- local JSON files ---------- */
const dir=path.join(process.cwd(),"data");
async function fileRead(name){
  try{const d=JSON.parse(await fs.readFile(path.join(dir,name+".json"),"utf8"));return Array.isArray(d)?d:[]}catch{return[]}
}
async function fileWrite(name,data){await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,name+".json"),JSON.stringify(data,null,2))}
function fileTx(fn){
  const run=async()=>{
    const cache={};
    const db={async get(name){if(!cache[name])cache[name]=await fileRead(name);return cache[name]}};
    const res=await fn(db);
    for(const n of Object.keys(cache))await fileWrite(n,cache[n]);
    return res;
  };
  const p=g.__glowLock.then(run,run);
  g.__glowLock=p.catch(()=>{});
  return p;
}

/* ---------- MongoDB Atlas ---------- */
function col(name){
  if(!g.__glowMongo)g.__glowMongo=new MongoClient(URI).connect();
  return g.__glowMongo.then(c=>c.db(process.env.MONGODB_DB||"glow").collection(name));
}
async function mongoRead(name){
  const c=await col(name);
  return (await c.find({}).toArray()).map(({_id,...r})=>r);
}
// Same interface as the file version: db.get(name) returns a mutable array; changes are diffed and saved afterwards.
async function mongoTx(fn){
  const cache={},snap={};
  const db={async get(name){
    if(!cache[name]){cache[name]=await mongoRead(name);snap[name]=new Map(cache[name].map(r=>[r.id,JSON.stringify(r)]))}
    return cache[name];
  }};
  const res=await fn(db);
  for(const name of Object.keys(cache)){
    const ops=[],seen=new Set();
    for(const r of cache[name]){
      seen.add(r.id);
      if(snap[name].get(r.id)!==JSON.stringify(r))ops.push({replaceOne:{filter:{_id:r.id},replacement:{...r},upsert:true}});
    }
    for(const id of snap[name].keys())if(!seen.has(id))ops.push({deleteOne:{filter:{_id:id}}});
    if(ops.length)await(await col(name)).bulkWrite(ops);
  }
  return res;
}

export const read=URI?mongoRead:fileRead;
export const tx=URI?mongoTx:fileTx;
