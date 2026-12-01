import {NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/lib/auth";
import {tx} from "@/lib/db";
import {hashPw,verifyPw} from "@/lib/password";
import {safeUser} from "@/lib/users";
import {plans,rewards} from "@/lib/data";
export const dynamic="force-dynamic";
const err=(e,s)=>NextResponse.json({error:e},{status:s});
export async function GET(){
  const s=await getServerSession(authOptions);
  if(!s)return err("Unauthorized",401);
  if(s.user.role==="admin")return NextResponse.json({role:"admin",name:s.user.name,email:s.user.email});
  return tx(async db=>{
    const u=(await db.get("users")).find(x=>x.email===s.user.email.toLowerCase());
    return u?NextResponse.json(safeUser(u)):err("Account not found",404);
  });
}
export async function PATCH(req){
  const s=await getServerSession(authOptions);
  if(!s||s.user.role==="admin")return err("Unauthorized",401);
  let b;try{b=await req.json()}catch{return err("Invalid request",400)}
  return tx(async db=>{
    const u=(await db.get("users")).find(x=>x.email===s.user.email.toLowerCase());
    if(!u)return err("Account not found",404);
    const today=new Date().toISOString().slice(0,10);
    if(b.action==="name"){
      const n=String(b.name||"").trim();if(n.length<2||n.length>60)return err("Invalid name",400);u.name=n;
    }else if(b.action==="plan"){
      if(!plans.some(p=>p.name===b.plan))return err("Unknown plan",400);u.plan=b.plan;
    }else if(b.action==="password"){
      const nx=String(b.next||"");if(nx.length<6)return err("New password must be at least 6 characters",400);
      if(u.passHash&&!verifyPw(String(b.current||""),u.passHash))return err("Current password is wrong",400);
      u.passHash=hashPw(nx);
    }else if(b.action==="redeem"){
      const r=rewards.find(x=>x.id===b.id);if(!r)return err("Unknown reward",400);
      if(u.points<r.cost)return err("Not enough points",400);
      const code="RWD"+Math.random().toString(36).slice(2,7).toUpperCase();
      u.points-=r.cost;u.coupons.push({code,flat:r.flat,label:r.name});u.history.unshift({t:"Redeemed "+r.name,pts:-r.cost,d:today});
    }else return err("Unknown action",400);
    return NextResponse.json(safeUser(u));
  });
}
