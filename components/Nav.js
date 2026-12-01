"use client";
import Link from "next/link";
import {useSession,signOut} from "next-auth/react";
export default function Nav(){
  const {data:s}=useSession(),u=s?.user;
  return(<header className="nav"><Link href="/" className="logo">Glow<span>.</span></Link>
  <nav><Link href="/services">Services</Link><Link href="/stylists">Stylists</Link>
  {u?.role==="admin"?<Link href="/admin">Admin Panel</Link>:<Link href="/dashboard">Membership</Link>}</nav>
  <div className="navr">{u?<><span className="uchip">{u.role==="admin"?"🛡 ":"👤 "}{u.name?.split(" ")[0]}</span><button className="btn sm ghost dark" onClick={()=>signOut({callbackUrl:"/"})}>Sign out</button></>
  :<Link className="btn sm ghost dark" href="/login">Log in</Link>}
  {u?.role!=="admin"&&<Link className="btn sm" href="/book">Book now</Link>}</div></header>)}
