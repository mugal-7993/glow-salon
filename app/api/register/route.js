import {NextResponse} from "next/server";
import {tx} from "@/lib/db";
import {hashPw} from "@/lib/password";
import {newUser,ADMIN_EMAIL} from "@/lib/users";
export const dynamic="force-dynamic";
const err=(e,s)=>NextResponse.json({error:e},{status:s});
export async function POST(req){
  let b;try{b=await req.json()}catch{return err("Invalid request",400)}
  const name=String(b.name||"").trim(),email=String(b.email||"").trim().toLowerCase(),pw=String(b.password||"");
  if(name.length<2||name.length>60)return err("Please enter your name",400);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return err("Enter a valid email",400);
  if(pw.length<6)return err("Password must be at least 6 characters",400);
  if(email===ADMIN_EMAIL())return err("This email is reserved",400);
  return tx(async db=>{
    const users=await db.get("users");
    if(users.find(u=>u.email===email))return err("An account with this email already exists. Please log in.",409);
    users.push(newUser({name,email,passHash:hashPw(pw)}));
    return NextResponse.json({ok:true});
  });
}
