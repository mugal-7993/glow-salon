import Link from "next/link";
import {Img,Stars} from "@/components/ui";
import {IMG,services,stylists,plans,reviews as seedReviews} from "@/lib/data";
import {read} from "@/lib/db";
import {summarize} from "@/lib/ratings";
export const dynamic="force-dynamic";
export default async function Home(){
  const all=await read("reviews"),st=summarize(all);
  const real=[...all].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3).map(r=>({n:r.name+" · "+(stylists.find(s=>s.id===r.stylist)?.name||""),t:r.comment||"Great experience!",r:r.rating,k:"r"+r.id}));
  const rev=[...real,...seedReviews.map(x=>({...x,k:x.n}))].slice(0,3);
  return(<>
<section className="hero" style={{backgroundImage:`linear-gradient(90deg,rgba(32,16,26,.85),rgba(32,16,26,.25)),url(${IMG.hero})`}}>
<div className="wrap"><span className="eyebrow">Salon · Spa · Membership</span>
<h1>Where beauty meets <em>confidence</em></h1>
<p>Book expert stylists, enjoy curated packages and earn rewards with every visit.</p>
<div className="cta"><Link className="btn" href="/book">Book appointment</Link><Link className="btn ghost" href="/services">Explore services</Link></div></div></section>
<section className="stats wrap">{[["12k+","Happy clients"],[st.overall.avg.toFixed(1)+"★","Average rating ("+st.overall.count+" reviews)"],["15+","Expert stylists"],["9 yrs","Of experience"]].map(([a,b])=><div key={b}><b>{a}</b><span>{b}</span></div>)}</section>
<section className="wrap sec"><div className="head"><span className="eyebrow">What we do</span><h2>Popular services</h2></div>
<div className="grid">{services.slice(0,6).map(s=><Link href={"/book?s="+s.id} className="card hov" key={s.id}><Img src={s.img} alt={s.name} className="cimg"/><div className="cb"><h3>{s.name}</h3><p className="mute">{s.desc}</p><div className="row"><b className="price">${s.price}</b><span className="mute">{s.mins} min</span></div></div></Link>)}</div></section>
<section className="band"><div className="wrap sec"><div className="head"><span className="eyebrow">Meet the team</span><h2>Our expert stylists</h2></div>
<div className="grid4">{stylists.map(s=><Link href={"/stylists/"+s.id} className="card hov center" key={s.id}><Img src={s.img} alt={s.name} className="avatar"/><h3>{s.name}</h3><p className="mute">{s.role}</p><Stars n={st.stylists[s.id].avg}/> <span className="mute">{st.stylists[s.id].avg.toFixed(1)} ({st.stylists[s.id].count})</span></Link>)}</div></div></section>
<section className="wrap sec"><div className="head"><span className="eyebrow">Join the club</span><h2>Membership plans</h2><p className="mute">Save on every visit and earn rewards faster.</p></div>
<div className="grid3">{plans.map(p=><div className={"card plan "+(p.pop?"pop":"")} key={p.name}>{p.pop&&<span className="badge">Most popular</span>}<h3>{p.name}</h3>
<div className="big">${p.price}<small>/month</small></div>{p.perks.map(x=><div className="perk" key={x}>✓ {x}</div>)}<Link className={"btn "+(p.pop?"":"ghost dark")} href="/dashboard?tab=Plans">Choose {p.name}</Link></div>)}</div></section>
<section className="band"><div className="wrap sec"><div className="head"><span className="eyebrow">Testimonials</span><h2>Loved by our clients</h2></div>
<div className="grid3">{rev.map(r=><div className="card pad" key={r.k}><Stars n={r.r}/><p>“{r.t}”</p><b>{r.n}</b></div>)}</div></div></section>
<section className="wrap sec"><div className="gallery">{[IMG.hair,IMG.nails,IMG.facial,IMG.makeup].map((g,i)=><Img key={i} src={g} className="gimg"/>)}</div></section>
<section className="cta-band"><h2>Ready for your glow-up?</h2><Link className="btn" href="/book">Book your visit</Link></section></>)}
