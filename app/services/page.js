"use client";
import {useState} from "react";
import Link from "next/link";
import {Img} from "@/components/ui";
import {services,cats} from "@/lib/data";
export default function Services(){
  const [c,setC]=useState("All"),[q,setQ]=useState("");
  const list=services.filter(s=>(c==="All"||s.cat===c)&&s.name.toLowerCase().includes(q.toLowerCase()));
  return(<><section className="ph-head"><h1>Services & Packages</h1><p>Find the perfect treatment for you.</p></section>
  <div className="wrap sec"><div className="filters">{cats.map(x=><button key={x} className={"chip "+(c===x?"on":"")} onClick={()=>setC(x)}>{x}</button>)}
  <input placeholder="Search services…" value={q} onChange={e=>setQ(e.target.value)}/></div>
  <div className="grid">{list.map(s=><div className="card hov" key={s.id}><Img src={s.img} alt={s.name} className="cimg"/>{s.hot&&<span className="badge">Best seller</span>}
  <div className="cb"><span className="tag">{s.cat}</span><h3>{s.name}</h3><p className="mute">{s.desc}</p>{s.incl&&<p className="mute">✓ {s.incl.join(" · ")}</p>}
  <div className="row"><b className="price">${s.price}</b><span className="mute">{s.mins} min</span></div><Link className="btn sm" href={"/book?s="+s.id}>Book now</Link></div></div>)}
  {!list.length&&<p className="mute">No services found.</p>}</div></div></>)}
