"use client";
import {useState,useEffect} from "react";
import Link from "next/link";
import {Img,useToast} from "@/components/ui";
import {services,stylists,slots,plans,promos,cats} from "@/lib/data";
import {useSession} from "next-auth/react";
const steps=["Service","Stylist","Date & Time","Confirm"];
const r2=n=>Math.round(n*100)/100;
export default function Book(){
  const {data:ses,status}=useSession(),[toast,show]=useToast(),[busy,setBusy]=useState([]),[me,setMe]=useState(null);
  const [step,setStep]=useState(0),[svc,setSvc]=useState(""),[sty,setSty]=useState(0),[date,setDate]=useState(""),[time,setTime]=useState("");
  const [cat,setCat]=useState("All"),[note,setNote]=useState(""),[code,setCode]=useState(""),[promo,setPromo]=useState(null),[done,setDone]=useState(null),[sending,setSending]=useState(false);
  const loadSlots=()=>fetch("/api/bookings?slots=1",{cache:"no-store"}).then(r=>r.json()).then(setBusy).catch(()=>{});
  useEffect(()=>{loadSlots()},[]);
  useEffect(()=>{if(status==="authenticated"&&ses?.user?.role!=="admin")fetch("/api/me",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(setMe)},[status,ses]);
  useEffect(()=>{const p=new URLSearchParams(location.search);if(p.get("s")){setSvc(p.get("s"));setStep(1)}if(p.get("st"))setSty(+p.get("st"))},[]);
  const sv=services.find(x=>x.id===svc),st=stylists.find(x=>x.id===sty),pl=plans.find(p=>p.name===me?.plan)||plans[0];
  const base=sv?sv.price:0,mem=r2(base*pl.off/100),pr=promo?(promo.pct?r2(base*promo.pct/100):promo.flat):0;
  const total=Math.max(0,r2(base-mem-pr)),pts=Math.floor(total*pl.mult);
  const taken=busy.filter(b=>b.date===date&&b.stylist===sty).map(b=>b.time);
  const can=[sv,st,date&&time,true][step];
  const apply=()=>{const c=code.trim().toUpperCase();
    if(promos[c]){if(c==="FIRST15"&&me?.usedPromos?.includes(c))return show("FIRST15 was already used");setPromo({code:c,pct:promos[c]})}
    else{const k=me?.coupons?.find(x=>x.code===c);k?setPromo({code:c,flat:k.flat}):show("Invalid code")}};
  const confirm=async()=>{
    setSending(true);
    const res=await fetch("/api/bookings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({service:sv.id,stylist:sty,date,time,note,code:promo?.code||""})});
    const d=await res.json();setSending(false);
    if(!res.ok){loadSlots();return show(d.error||"Booking failed")}
    setDone(d)};
  if(status==="unauthenticated")return(<div className="wrap sec center"><div className="card pad success"><h2>Please log in to book 🔐</h2><p className="mute">Log in or create a free account to confirm your appointment and earn rewards.</p><Link className="btn" href="/login?next=/book">Log in / Register</Link></div></div>);
  if(ses?.user?.role==="admin")return(<div className="wrap sec center"><div className="card pad success"><h2>Admin account 🛡</h2><p className="mute">Admins manage bookings from the Admin Panel. Log in as a customer to book.</p><Link className="btn" href="/admin">Open Admin Panel</Link></div></div>);
  if(done)return(<div className="wrap sec center"><div className="card pad success"><div className="big">🎉</div><h1>Booking requested!</h1>
    <p>{done.service} with {done.stylistName}<br/>{done.date} at {done.time}</p><p>Total: <b>${done.total}</b></p><p><b>+{done.pts} reward points</b> will be added once your visit is completed.</p>
    <Link className="btn" href="/dashboard?tab=Bookings">View my bookings</Link></div></div>);
  return(<><section className="ph-head"><h1>Book an Appointment</h1>
  <div className="steps">{steps.map((x,i)=><span key={x} className={i<=step?"on":""}>{i+1}. {x}</span>)}</div></section>
  <div className="wrap sec book">{toast}<div>
  {step===0&&<><div className="filters">{cats.map(x=><button key={x} className={"chip "+(cat===x?"on":"")} onClick={()=>setCat(x)}>{x}</button>)}</div>
    <div className="grid2">{services.filter(x=>cat==="All"||x.cat===cat).map(x=><div key={x.id} className={"card hov pick "+(svc===x.id?"sel":"")} onClick={()=>setSvc(x.id)}>
    <Img src={x.img} className="cimg sm"/><div className="cb"><b>{x.name}</b><div className="mute">${x.price} · {x.mins} min</div></div></div>)}</div></>}
  {step===1&&<div className="grid2">{stylists.map(x=><div key={x.id} className={"card hov pick center "+(sty===x.id?"sel":"")} onClick={()=>setSty(x.id)}>
    <Img src={x.img} className="avatar"/><h3>{x.name}</h3><p className="mute">{x.role}</p></div>)}</div>}
  {step===2&&<div className="card pad"><h3>Pick a date</h3><input type="date" min={new Date().toISOString().slice(0,10)} value={date} onChange={e=>{setDate(e.target.value);setTime("")}}/>
    <h3>Available times</h3><div>{slots.map(t=><button key={t} disabled={!date||taken.includes(t)} className={"chip "+(time===t?"on":"")} onClick={()=>setTime(t)}>{t}</button>)}</div></div>}
  {step===3&&<div className="card pad"><h3>Notes for your stylist</h3><textarea rows={3} placeholder="Any preferences or allergies?" value={note} onChange={e=>setNote(e.target.value)}/>
    <h3>Promo code</h3><div className="filters"><input placeholder="GLOW10 or FIRST15" value={code} onChange={e=>setCode(e.target.value)}/><button className="btn sm" onClick={apply}>Apply</button></div>
    {promo&&<p className="ok">✓ {promo.code} applied</p>}{me?.coupons?.length>0&&<p className="mute">Your reward codes: {me.coupons.map(c=>c.code).join(", ")}</p>}</div>}
  <div className="nav2">{step>0&&<button className="btn ghost dark" onClick={()=>setStep(step-1)}>← Back</button>}
    {step<3?<button className="btn" disabled={!can} onClick={()=>setStep(step+1)}>Continue →</button>:<button className="btn" disabled={sending} onClick={confirm}>{sending?"Booking…":"Confirm booking"}</button>}</div></div>
  <aside className="card pad sticky"><h3>Your booking</h3>{sv?<><div className="row"><span>{sv.name}</span><b>${sv.price}</b></div>
    {st&&<div className="row"><span>Stylist</span><span>{st.name}</span></div>}{date&&<div className="row"><span>When</span><span>{date} {time}</span></div>}
    {mem>0&&<div className="row ok"><span>{pl.name} discount</span><span>-${mem.toFixed(2)}</span></div>}{pr>0&&<div className="row ok"><span>Promo</span><span>-${pr.toFixed(2)}</span></div>}
    <div className="row"><b>Total</b><b className="price">${total}</b></div><p className="mute">Earn {pts} points ({pl.mult}x)</p></>:<p className="mute">Select a service to begin.</p>}
    {pl.name==="Free"&&<Link href="/dashboard?tab=Plans" className="mute">Upgrade to save up to 20% →</Link>}</aside></div></>)}
