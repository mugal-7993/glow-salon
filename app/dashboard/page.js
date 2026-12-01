"use client";
import {useState,useEffect,useCallback} from "react";
import {useSession} from "next-auth/react";
import Link from "next/link";
import {useToast} from "@/components/ui";
import {plans,rewards,tiers,tierOf,stylists} from "@/lib/data";
const today=()=>new Date().toISOString().slice(0,10);
const post=(url,method,body)=>fetch(url,{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}).then(async r=>({ok:r.ok,d:await r.json()}));
export default function Dashboard(){
  const {data:ses,status}=useSession(),[tab,setTab]=useState("Overview"),[toast,show]=useToast(),[me,setMe]=useState(null),[mine,setMine]=useState([]);
  const [name,setName]=useState(""),[pw,setPw]=useState({current:"",next:""});
  const load=useCallback(async()=>{
    const [m,b]=await Promise.all([fetch("/api/me",{cache:"no-store"}).then(r=>r.ok?r.json():null),fetch("/api/bookings",{cache:"no-store"}).then(r=>r.ok?r.json():[])]);
    if(m){setMe(m);setName(n=>n||m.name)}setMine(b);
  },[]);
  useEffect(()=>{if(status==="authenticated")load()},[status,load]);
  useEffect(()=>{const t=new URLSearchParams(location.search).get("tab");if(["Overview","Bookings","Rewards","Plans","Profile"].includes(t))setTab(t)},[]);
  if(status==="loading")return <div className="wrap sec">Loading…</div>;
  if(status==="unauthenticated")return(<div className="wrap sec center"><div className="card pad success"><h2>Log in to view your membership 🔐</h2><Link className="btn" href="/login?next=/dashboard">Log in / Register</Link></div></div>);
  if(ses?.user?.role==="admin")return(<div className="wrap sec center"><div className="card pad success"><h2>You're signed in as admin 🛡</h2><Link className="btn" href="/admin">Open Admin Panel</Link></div></div>);
  if(!me)return <div className="wrap sec">Loading…</div>;
  const t=tierOf(me.points),next=tiers.find(x=>x.min>me.points),pct=next?((me.points-t.min)/(next.min-t.min))*100:100,td=today();
  const open=b=>["Pending","Confirmed"].includes(b.status),up=mine.filter(b=>open(b)&&b.date>=td).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)),past=mine.filter(b=>!up.includes(b)).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
  const act=async(body,msg)=>{const {ok,d}=await post("/api/me","PATCH",body);if(!ok)return show(d.error||"Something went wrong");setMe(d);show(msg(d))};
  const cancel=async id=>{const {ok,d}=await post("/api/bookings","PATCH",{id,status:"Cancelled"});show(ok?"Booking cancelled":d.error||"Could not cancel");load()};
  const Bk=({b})=><div className="row"><span><b>{b.service}</b> · ${b.total}<br/><span className="mute">{stylists.find(x=>x.id===b.stylist)?.name} · {b.date} · {b.time} · <b>{b.status}</b></span></span>
    <span>{open(b)&&b.date>=td&&<button className="btn sm ghost dark" onClick={()=>cancel(b.id)}>Cancel</button>}
    {b.status==="Completed"&&<Link className="btn sm" href={"/stylists/"+b.stylist+"#rate"}>⭐ Rate</Link>}</span></div>;
  return(<><section className="ph-head"><h1>Welcome back, {me.name}</h1><p>{me.plan} member · {t.n} tier</p></section>
  <div className="wrap sec">{toast}<div className="tabs">{["Overview","Bookings","Rewards","Plans","Profile"].map(x=><button key={x} className={"chip "+(tab===x?"on":"")} onClick={()=>setTab(x)}>{x}</button>)}</div>
  {tab==="Overview"&&<><div className="grid3"><div className="card pad"><span className="mute">Plan</span><div className="big">{me.plan}</div></div>
    <div className="card pad"><span className="mute">Reward points</span><div className="big">{me.points}</div></div>
    <div className="card pad"><span className="mute">Tier · {t.n}</span><div className="bar"><i style={{width:pct+"%"}}/></div><span className="mute">{next?`${next.min-me.points} pts to ${next.n}`:"Top tier reached 🎉"}</span></div></div>
    <div className="grid2" style={{marginTop:20}}><div className="card pad"><h3>Upcoming</h3>{up.length?up.slice(0,3).map(b=><Bk key={b.id} b={b}/>):<p className="mute">Nothing booked. <Link href="/book"><u>Book now</u></Link></p>}</div>
    <div className="card pad"><h3>Points activity</h3>{me.history.length?me.history.slice(0,5).map((h,i)=><div className="row" key={i}><span>{h.t}</span><b className={h.pts>0?"ok":""}>{h.pts>0?"+":""}{h.pts}</b></div>):<p className="mute">No activity yet. Points are added when a visit is completed.</p>}</div></div></>}
  {tab==="Bookings"&&<div className="grid2"><div className="card pad"><h3>Upcoming ({up.length})</h3>{up.map(b=><Bk key={b.id} b={b}/>)}{!up.length&&<p className="mute">None</p>}</div>
    <div className="card pad"><h3>Past ({past.length})</h3>{past.map(b=><Bk key={b.id} b={b}/>)}{!past.length&&<p className="mute">None</p>}</div></div>}
  {tab==="Rewards"&&<><div className="grid3">{rewards.map(r=><div className="card pad" key={r.id}><h3>{r.name}</h3><p className="mute">{r.cost} points</p><button className="btn sm" disabled={me.points<r.cost} onClick={()=>act({action:"redeem",id:r.id},()=>"Reward code added to your account")}>Redeem</button></div>)}</div>
    <div className="card pad" style={{marginTop:20}}><h3>My reward codes</h3>{me.coupons.length?me.coupons.map(c=><div className="row" key={c.code}><span>{c.label}</span><b>{c.code}</b></div>):<p className="mute">Redeem points to get codes, then use them at checkout.</p>}</div></>}
  {tab==="Plans"&&<><p className="mute">Demo mode: plans switch instantly (no payment).</p><div className="grid3">{plans.map(p=><div className={"card plan "+(me.plan===p.name?"pop":"")} key={p.name}><h3>{p.name}</h3><div className="big">${p.price}<small>/month</small></div>
    {p.perks.map(x=><div className="perk" key={x}>✓ {x}</div>)}<button className="btn" disabled={me.plan===p.name} onClick={()=>act({action:"plan",plan:p.name},()=>"Switched to "+p.name)}>{me.plan===p.name?"Current plan":"Switch to "+p.name}</button></div>)}</div></>}
  {tab==="Profile"&&<div className="grid2"><div className="card pad stack"><h3>Profile</h3><span className="mute">{me.email} · signed in with {me.provider==="google"?"Google":"email"}</span>
    <input value={name} onChange={e=>setName(e.target.value)}/><button className="btn sm" onClick={()=>act({action:"name",name},()=>"Name updated")}>Save name</button></div>
    <div className="card pad stack"><h3>Change password</h3>{me.hasPassword?<>
      <input type="password" placeholder="Current password" value={pw.current} onChange={e=>setPw({...pw,current:e.target.value})}/>
      <input type="password" placeholder="New password (6+ characters)" value={pw.next} onChange={e=>setPw({...pw,next:e.target.value})}/>
      <button className="btn sm" onClick={async()=>{await act({action:"password",...pw},()=>"Password changed");setPw({current:"",next:""})}}>Update password</button></>:<p className="mute">You signed in with Google, so there's no password to change.</p>}</div></div>}
  </div></>)}
