import Link from "next/link";
import {Img,Stars} from "@/components/ui";
import {stylists} from "@/lib/data";
import {getStats} from "@/lib/ratings";
export const dynamic="force-dynamic";
export default async function Stylists(){
  const st=await getStats(),list=[...stylists].sort((a,b)=>st.stylists[b.id].avg-st.stylists[a.id].avg),top=list[0].id;
  return(<><section className="ph-head"><h1>Our Stylists</h1><p>Talented professionals, rated live by real clients.</p></section>
  <div className="wrap sec"><div className="grid">{list.map(s=>{const r=st.stylists[s.id];return(<div className="card hov" key={s.id}>
    <Link href={"/stylists/"+s.id}><Img src={s.img} alt={s.name} className="cimg tall"/></Link>{s.id===top&&<span className="badge">Top rated</span>}
    <div className="cb"><h3><Link href={"/stylists/"+s.id}>{s.name}</Link></h3><div className="mute">{s.role} · {s.exp} yrs</div>
    <div><Stars n={r.avg}/> <b>{r.avg.toFixed(1)}</b> <span className="mute">({r.count} reviews)</span></div>
    <p className="mute">{s.bio}</p><div>{s.skills.map(k=><span className="tag" key={k}>{k}</span>)}</div><p className="mute">Available: {s.days}</p>
    <div className="filters"><Link className="btn sm" href={"/book?st="+s.id}>Book with {s.name.split(" ")[0]}</Link><Link className="btn sm ghost dark" href={"/stylists/"+s.id}>Reviews</Link></div></div></div>)})}</div></div></>)}
