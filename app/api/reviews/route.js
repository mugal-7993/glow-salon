import {NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/lib/auth";
import {read,tx} from "@/lib/db";
import {summarize,publicReview} from "@/lib/ratings";
import {stylists} from "@/lib/data";
export const dynamic="force-dynamic";
const err=(e,s)=>NextResponse.json({error:e},{status:s});
export async function GET(req){
  const s=await getServerSession(authOptions),sid=+new URL(req.url).searchParams.get("stylist")||0;
  const all=await read("reviews"),admin=s?.user?.role==="admin";
  const list=(sid?all.filter(r=>r.stylist===sid):all).slice().sort((a,b)=>b.date.localeCompare(a.date)).map(r=>publicReview(r,admin));
  const res={reviews:list,stats:summarize(all)};
  if(s&&!admin&&sid){
    const email=s.user.email.toLowerCase(),bk=await read("bookings");
    res.eligible=bk.some(b=>b.userEmail===email&&b.stylist===sid&&b.status==="Completed");
    const m=all.find(r=>r.userEmail===email&&r.stylist===sid);res.mine=m?publicReview(m):null;
  }
  return NextResponse.json(res);
}
export async function POST(req){
  const s=await getServerSession(authOptions);
  if(!s||s.user.role==="admin")return err("Please log in as a customer to leave a review",401);
  let b;try{b=await req.json()}catch{return err("Invalid request",400)}
  const sid=+b.stylist,rating=Math.round(+b.rating),comment=String(b.comment||"").trim().slice(0,500);
  if(!stylists.some(x=>x.id===sid))return err("Unknown stylist",400);
  if(!(rating>=1&&rating<=5))return err("Rating must be 1 to 5",400);
  const email=s.user.email.toLowerCase();
  return tx(async db=>{
    const bk=await db.get("bookings"),all=await db.get("reviews"),users=await db.get("users");
    const done=bk.filter(x=>x.userEmail===email&&x.stylist===sid&&x.status==="Completed");
    if(!done.length)return err("You can review a stylist after a completed visit",403);
    const u=users.find(x=>x.email===email),date=new Date().toISOString();
    let r=all.find(x=>x.userEmail===email&&x.stylist===sid);
    if(r){r.rating=rating;r.comment=comment;r.date=date;r.edited=true}
    else{r={id:Date.now()*10+Math.floor(Math.random()*10),stylist:sid,rating,comment,name:u?.name||s.user.name||"Guest",userEmail:email,service:done[done.length-1].service,date};all.push(r)}
    return NextResponse.json({review:publicReview(r),stats:summarize(all)});
  });
}
export async function DELETE(req){
  const s=await getServerSession(authOptions);
  if(!s)return err("Unauthorized",401);
  const id=+new URL(req.url).searchParams.get("id");
  return tx(async db=>{
    const all=await db.get("reviews"),i=all.findIndex(r=>r.id===id);
    if(i<0)return err("Not found",404);
    if(s.user.role!=="admin"&&all[i].userEmail!==s.user.email.toLowerCase())return err("Forbidden",403);
    all.splice(i,1);return NextResponse.json({ok:true,stats:summarize(all)});
  });
}
