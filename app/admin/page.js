"use client";
import {useState,useEffect,useCallback} from "react";
import Link from "next/link";
import {useSession} from "next-auth/react";
import {useToast,Stars} from "@/components/ui";
import {stylists} from "@/lib/data";
const STATUS=["Pending","Confirmed","Completed","Cancelled"],TABS=["Bookings","Reviews","Customers","Analytics"];
const j=async u=>{try{const r=await fetch(u,{cache:"no-store"});return r.ok?await r.json():null}catch{return null}};
const sname=id=>stylists.find(s=>s.id===id)?.name||"";
export default function Admin(){
  const {data:ses,status}=useSession(),admin=ses?.user?.role==="admin";
  const [tab,setTab]=useState("Bookings"),[bk,setBk]=useState([]),[rv,setRv]=useState([]),[us,setUs]=useState([]),[stats,setStats]=useState(null);
  const [f,setF]=useState("All"),[q,setQ]=useState(""),[toast,show]=useToast();
  const load=useCallback(async()=>{
    const [b,r,u,s]=await Promise.all([j("/api/bookings"),j("/api/reviews"),j("/api/users"),j("/api/stats")]);
    if(b)setBk([...b].sort((x,y)=>(y.date+y.time).localeCompare(x.date+x.time)));
    if(r)setRv(r.reviews);if(u)setUs(u);if(s)setStats(s);
  },[]);
  useEffect(()=>{if(admin)load()},[admin,load]);
  if(status==="loading")return <div className="wrap sec">Loading…</div>;
  if(!admin)return(<div className="wrap sec center"><div className="card pad success"><h2>Admin access only 🛡</h2><p className="mute">Please sign in with the admin account.</p><Link className="btn" href="/login">Admin login</Link></div></div>);
  const setStatus=async(id,status)=>{
    const r=await fetch("/api/bookings",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,status})});
    const d=await r.json();show(r.ok?"Marked "+status:d.error||"Failed");load();
  };
  const delReview=async id=>{
    if(!confirm("Delete this review? Ratings will be recalculated."))return;
    await fetch("/api/reviews?id="+id,{method:"DELETE"});show("Review deleted, ratings updated");load();
  };
  const live=bk.filter(b=>b.status!=="Cancelled"),revenue=bk.filter(b=>b.status==="Completed").reduce((a,b)=>a+b.total,0);
  const list=bk.filter(b=>(f==="All"||b.status===f)&&(b.userName+b.userEmail+b.service+b.stylistName).toLowerCase().includes(q.toLowerCase()));
  const byService={};live.forEach(b=>{byService[b.service]=(byService[b.service]||0)+b.total});
  const svcRows=Object.entries(byService).sort((a,b)=>b[1]-a[1]),maxS=Math.max(1,...svcRows.map(x=>x[1]));
  const byStylist=stylists.map(s=>({s,n:live.filter(b=>b.stylist===s.id).length})),maxT=Math.max(1,...byStylist.map(x=>x.n));
  return(<><section className="ph-head"><h1>Admin Panel</h1><p>Manage appointments, reviews and customers.</p></section>
  <div className="wrap sec">{toast}
  <div className="grid4" style={{marginBottom:24}}>{[["Bookings",bk.length],["Pending",bk.filter(b=>b.status==="Pending").length],["Customers",us.length],["Revenue (completed)","$"+revenue.toFixed(0)]].map(([a,b])=><div className="card pad center" key={a}><span className="mute">{a}</span><div className="big">{b}</div></div>)}</div>
  <div className="tabs">{TABS.map(x=><button key={x} className={"chip "+(tab===x?"on":"")} onClick={()=>setTab(x)}>{x}</button>)}</div>
  {tab==="Bookings"&&<><div className="filters">{["All",...STATUS].map(x=><button key={x} className={"chip "+(f===x?"on":"")} onClick={()=>setF(x)}>{x}</button>)}<input placeholder="Search customer, service…" value={q} onChange={e=>setQ(e.target.value)}/></div>
    <div className="card tablewrap"><table><thead><tr><th>Customer</th><th>Service</th><th>Stylist</th><th>When</th><th>Total</th><th>Status</th></tr></thead><tbody>
    {list.map(b=><tr key={b.id}><td>{b.userName}<br/><span className="mute">{b.userEmail}</span></td><td>{b.service}{b.note&&<><br/><span className="mute">“{b.note}”</span></>}</td><td>{b.stylistName}</td><td>{b.date}<br/>{b.time}</td><td>${b.total}</td>
    <td>{b.status==="Cancelled"?<b className="danger">Cancelled</b>:<select value={b.status} onChange={e=>setStatus(b.id,e.target.value)}>{STATUS.map(s=><option key={s}>{s}</option>)}</select>}</td></tr>)}
    {!list.length&&<tr><td colSpan="6" className="mute">No bookings found.</td></tr>}</tbody></table></div></>}
  {tab==="Reviews"&&<div className="card pad"><h3>All customer reviews ({rv.length})</h3>
    {stats&&<div style={{margin:"10px 0"}}>{stylists.map(s=><span className="tag" key={s.id}>{s.name.split(" ")[0]}: {stats.stylists[s.id].avg.toFixed(1)}★ ({stats.stylists[s.id].count})</span>)}</div>}
    {rv.map(r=><div className="rev row" key={r.id}><span><Stars n={r.rating}/> <b>{r.name}</b> <span className="mute">→ {sname(r.stylist)} · {r.date.slice(0,10)}</span>{r.comment&&<p>“{r.comment}”</p>}</span><button className="btn sm ghost dark" onClick={()=>delReview(r.id)}>Delete</button></div>)}
    {!rv.length&&<p className="mute">No customer reviews yet. They appear after a customer's visit is marked Completed and they rate it.</p>}</div>}
  {tab==="Customers"&&<div className="card tablewrap"><table><thead><tr><th>Name</th><th>Email</th><th>Sign-in</th><th>Plan</th><th>Points</th><th>Bookings</th><th>Joined</th></tr></thead><tbody>
    {us.map(u=><tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.provider==="google"?"Google":"Email"}</td><td>{u.plan}</td><td>{u.points}</td><td>{bk.filter(b=>b.userEmail===u.email).length}</td><td>{u.createdAt.slice(0,10)}</td></tr>)}
    {!us.length&&<tr><td colSpan="7" className="mute">No customers yet.</td></tr>}</tbody></table></div>}
  {tab==="Analytics"&&<div className="grid2"><div className="card pad"><h3>Revenue by service</h3>{svcRows.map(([n,v])=><div className="hbar" key={n}><span>{n}</span><i><b style={{width:(v/maxS*100)+"%"}}/></i><em>${v.toFixed(0)}</em></div>)}{!svcRows.length&&<p className="mute">No data yet.</p>}</div>
    <div className="card pad"><h3>Bookings per stylist</h3>{byStylist.map(({s,n})=><div className="hbar" key={s.id}><span>{s.name}</span><i><b style={{width:(n/maxT*100)+"%"}}/></i><em>{n}</em></div>)}</div>
    <div className="card pad"><h3>Live stylist ratings</h3>{stats&&stylists.map(s=><div className="row" key={s.id}><span>{s.name}</span><span><Stars n={stats.stylists[s.id].avg}/> <b>{stats.stylists[s.id].avg.toFixed(1)}</b></span></div>)}</div>
    <div className="card pad"><h3>Booking status</h3>{STATUS.map(s=><div className="row" key={s}><span>{s}</span><b>{bk.filter(b=>b.status===s).length}</b></div>)}</div></div>}
  </div></>)}
