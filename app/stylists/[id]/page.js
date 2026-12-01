import Link from "next/link";
import {notFound} from "next/navigation";
import {Img,Stars} from "@/components/ui";
import ReviewForm from "@/components/ReviewForm";
import {stylists} from "@/lib/data";
import {read} from "@/lib/db";
import {summarize,publicReview} from "@/lib/ratings";
export const dynamic="force-dynamic";
export default async function StylistPage({params}){
  const s=stylists.find(x=>x.id===+params.id);if(!s)notFound();
  const all=await read("reviews"),r=summarize(all).stylists[s.id];
  const list=all.filter(x=>x.stylist===s.id).sort((a,b)=>b.date.localeCompare(a.date)).map(x=>publicReview(x));
  const max=Math.max(1,...r.dist);
  return(<><section className="ph-head"><h1>{s.name}</h1><p>{s.role} · {s.exp} years experience</p></section>
  <div className="wrap sec"><div className="profile"><div><div className="card"><Img src={s.img} alt={s.name} className="cimg tall"/></div></div>
  <div className="stack"><div className="card pad"><div className="filters" style={{alignItems:"center",gap:24}}>
    <div className="center"><div className="bigrate">{r.avg.toFixed(1)}</div><Stars n={r.avg}/><div className="mute">{r.count} reviews</div></div>
    <div style={{flex:1,minWidth:200}}>{[5,4,3,2,1].map((k,i)=><div className="dist" key={k}><span>{k}★</span><i><b style={{width:(r.dist[i]/max*100)+"%"}}/></i><span>{r.dist[i]}</span></div>)}
    <div className="mute">Breakdown shows new reviews from our website.</div></div></div>
    <p>{s.bio}</p><div>{s.skills.map(k=><span className="tag" key={k}>{k}</span>)}</div><p className="mute">Available: {s.days}</p>
    <Link className="btn" href={"/book?st="+s.id}>Book with {s.name.split(" ")[0]}</Link></div>
  <ReviewForm stylistId={s.id} stylistName={s.name}/>
  <div className="card pad"><h3>Client reviews</h3>{list.length?list.map(x=><div className="rev" key={x.id}><Stars n={x.rating}/> <b>{x.name}</b> <span className="mute">· {x.service} · {x.date.slice(0,10)}</span>{x.comment&&<p>“{x.comment}”</p>}</div>)
    :<p className="mute">No new reviews yet. Be the first after your visit!</p>}</div></div></div></div></>)}
