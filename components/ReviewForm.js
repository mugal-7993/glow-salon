"use client";
import {useState,useEffect} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useSession} from "next-auth/react";
import {RatingInput,useToast} from "@/components/ui";
export default function ReviewForm({stylistId,stylistName}){
  const {data:ses,status}=useSession(),router=useRouter(),[toast,show]=useToast();
  const [info,setInfo]=useState(null),[rating,setRating]=useState(0),[comment,setComment]=useState(""),[busy,setBusy]=useState(false);
  const admin=ses?.user?.role==="admin";
  const load=()=>fetch("/api/reviews?stylist="+stylistId,{cache:"no-store"}).then(r=>r.json()).then(d=>{setInfo(d);if(d.mine){setRating(d.mine.rating);setComment(d.mine.comment||"")}});
  useEffect(()=>{if(status==="authenticated"&&!admin)load()},[status,admin]);
  const submit=async()=>{
    if(!rating)return show("Please pick a star rating");
    setBusy(true);
    const res=await fetch("/api/reviews",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({stylist:stylistId,rating,comment})});
    const d=await res.json();setBusy(false);
    if(!res.ok)return show(d.error||"Could not save review");
    show("Thanks! Ratings updated everywhere ⭐");load();router.refresh();
  };
  const del=async()=>{
    if(!info?.mine)return;
    await fetch("/api/reviews?id="+info.mine.id,{method:"DELETE"});
    setRating(0);setComment("");show("Review removed");load();router.refresh();
  };
  return(<div className="card pad" id="rate">{toast}<h3>Rate {stylistName}</h3>
    {status==="loading"&&<p className="mute">Loading…</p>}
    {status==="unauthenticated"&&<p className="mute">Please <Link href={"/login?next=/stylists/"+stylistId} className="linkbtn">log in</Link> to leave a review.</p>}
    {admin&&<p className="mute">Admin accounts can't post reviews, but can delete them from the Admin Panel.</p>}
    {status==="authenticated"&&!admin&&info&&!info.eligible&&<p className="mute">You can rate {stylistName.split(" ")[0]} after a completed visit. <Link href={"/book?st="+stylistId} className="linkbtn">Book now →</Link></p>}
    {status==="authenticated"&&!admin&&info?.eligible&&<div className="stack">
      <RatingInput value={rating} onChange={setRating}/>
      <textarea rows={3} maxLength={500} placeholder="Tell others about your experience (optional)" value={comment} onChange={e=>setComment(e.target.value)}/>
      <div className="filters"><button className="btn sm" disabled={busy} onClick={submit}>{info.mine?"Update review":"Submit review"}</button>
      {info.mine&&<button className="btn sm ghost dark" onClick={del}>Delete my review</button>}</div></div>}
  </div>)}
