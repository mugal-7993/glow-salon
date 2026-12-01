import {NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/lib/auth";
import {read,tx} from "@/lib/db";
import {services,stylists,slots,plans,promos} from "@/lib/data";
export const dynamic="force-dynamic";
const STATUSES=["Pending","Confirmed","Completed","Cancelled"];
const err=(error,status)=>NextResponse.json({error},{status});
const r2=n=>Math.round(n*100)/100;

export async function GET(req){
  const all=await read("bookings");
  if(new URL(req.url).searchParams.get("slots"))return NextResponse.json(all.filter(b=>b.status!=="Cancelled").map(b=>({date:b.date,time:b.time,stylist:b.stylist})));
  const s=await getServerSession(authOptions);
  if(!s)return err("Unauthorized",401);
  return NextResponse.json(s.user.role==="admin"?all:all.filter(b=>b.userEmail===s.user.email.toLowerCase()));
}

export async function POST(req){
  const s=await getServerSession(authOptions);
  if(!s)return err("Please log in",401);
  if(s.user.role==="admin")return err("Admin accounts cannot book appointments",403);
  let b;try{b=await req.json()}catch{return err("Invalid request",400)}
  const svc=services.find(x=>x.id===b.service),sty=stylists.find(x=>x.id===+b.stylist);
  if(!svc)return err("Unknown service",400);
  if(!sty)return err("Unknown stylist",400);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(b.date||"")||b.date<new Date().toISOString().slice(0,10))return err("Invalid date",400);
  if(!slots.includes(b.time))return err("Invalid time",400);
  const email=s.user.email.toLowerCase(),code=String(b.code||"").trim().toUpperCase();
  return tx(async db=>{
    const users=await db.get("users"),all=await db.get("bookings");
    const u=users.find(x=>x.email===email);
    if(!u)return err("Account not found",404);
    if(all.some(x=>x.date===b.date&&x.time===b.time&&x.stylist===sty.id&&x.status!=="Cancelled"))return err("Slot already taken",409);
    const plan=plans.find(p=>p.name===u.plan)||plans[0];
    const base=svc.price,mem=r2(base*plan.off/100);
    let off=0,coupon=null;
    if(code){
      if(promos[code]){
        if(code==="FIRST15"&&u.usedPromos.includes(code))return err("FIRST15 can only be used once",400);
        off=r2(base*promos[code]/100);if(code==="FIRST15")u.usedPromos.push(code);
      }else{
        const k=u.coupons.find(x=>x.code===code);
        if(!k)return err("Invalid promo code",400);
        off=k.flat;coupon=k;u.coupons=u.coupons.filter(x=>x.code!==code);
      }
    }
    const total=Math.max(0,r2(base-mem-off));
    const rec={id:Date.now()*10+Math.floor(Math.random()*10),service:svc.name,serviceId:svc.id,stylist:sty.id,stylistName:sty.name,date:b.date,time:b.time,
      base,total,note:String(b.note||"").slice(0,500),status:"Pending",userName:u.name,userEmail:email,
      promoCode:code,coupon,pts:Math.floor(total*plan.mult),pointsAwarded:false,refunded:false,createdAt:new Date().toISOString()};
    all.push(rec);return NextResponse.json(rec);
  });
}

export async function PATCH(req){
  const s=await getServerSession(authOptions);
  if(!s)return err("Unauthorized",401);
  let j;try{j=await req.json()}catch{return err("Invalid request",400)}
  if(!STATUSES.includes(j.status))return err("Invalid status",400);
  const admin=s.user.role==="admin",email=s.user.email.toLowerCase();
  return tx(async db=>{
    const all=await db.get("bookings"),users=await db.get("users"),b=all.find(x=>x.id===j.id);
    if(!b)return err("Not found",404);
    if(!admin&&(b.userEmail!==email||j.status!=="Cancelled"||!["Pending","Confirmed"].includes(b.status)))return err("Forbidden",403);
    if(b.status==="Cancelled"&&j.status!=="Cancelled")return err("Cancelled bookings can't be reopened",400);
    const u=users.find(x=>x.email===b.userEmail),today=new Date().toISOString().slice(0,10);
    b.status=j.status;
    if(u&&j.status==="Completed"&&!b.pointsAwarded){
      u.points+=b.pts;u.history.unshift({t:"Completed "+b.service,pts:b.pts,d:today});b.pointsAwarded=true;
    }
    if(u&&j.status==="Cancelled"&&!b.refunded){
      if(b.coupon)u.coupons.push(b.coupon);
      if(b.promoCode==="FIRST15")u.usedPromos=u.usedPromos.filter(x=>x!=="FIRST15");
      if(b.pointsAwarded){u.points=Math.max(0,u.points-b.pts);u.history.unshift({t:"Cancelled "+b.service,pts:-b.pts,d:today})}
      b.refunded=true;
    }
    return NextResponse.json(b);
  });
}
