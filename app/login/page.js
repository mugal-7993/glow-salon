"use client";
import {useState,useEffect} from "react";
import {signIn,getProviders} from "next-auth/react";
import {useRouter} from "next/navigation";
const TABS=[["login","🔑 Login"],["register","✨ Register"],["admin","🛡 Admin"]];
const GLogo=()=><svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>;
export default function Login(){
  const r=useRouter(),[tab,setTab]=useState("login"),[f,setF]=useState({name:"",email:"",password:"",confirm:""}),[err,setErr]=useState(""),[busy,setBusy]=useState(false),[google,setGoogle]=useState(null);
  useEffect(()=>{getProviders().then(p=>setGoogle(!!p?.google)).catch(()=>setGoogle(false))},[]);
  const set=k=>e=>setF({...f,[k]:e.target.value});
  const next=()=>{const n=new URLSearchParams(location.search).get("next");return n&&n.startsWith("/")&&!n.startsWith("//")?n:"/dashboard"};
  const sign=async(id,body,to,msg)=>{
    const res=await signIn(id,{...body,redirect:false});
    if(res?.error){setErr(msg);setBusy(false);return}
    r.push(to);r.refresh();
  };
  const submit=async e=>{
    e.preventDefault();setErr("");setBusy(true);
    try{
      if(tab==="admin")return await sign("admin",{email:f.email,password:f.password},"/admin","Invalid admin email or password");
      if(tab==="login")return await sign("login",{email:f.email,password:f.password},next(),"Wrong email or password");
      if(f.password!==f.confirm){setErr("Passwords do not match");setBusy(false);return}
      const res=await fetch("/api/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:f.name,email:f.email,password:f.password})});
      const d=await res.json();
      if(!res.ok){setErr(d.error||"Could not register");setBusy(false);return}
      await sign("login",{email:f.email,password:f.password},next(),"Account created, please log in");
    }catch{setErr("Something went wrong. Please try again.");setBusy(false)}
  };
  const titles={login:["Welcome back","Log in to book appointments and earn rewards."],register:["Create your account","Join Glow and start earning reward points."],admin:["Admin login","Sign in to manage appointments, reviews and customers."]};
  return(<div className="loginwrap"><form className="card loginbox" onSubmit={submit}>
    <h1 style={{fontSize:32}}>{titles[tab][0]}</h1><p className="mute">{titles[tab][1]}</p>
    <div className="filters" style={{justifyContent:"center"}}>{TABS.map(([k,l])=><button type="button" key={k} className={"chip "+(tab===k?"on":"")} onClick={()=>{setTab(k);setErr("")}}>{l}</button>)}</div>
    {tab!=="admin"&&<><button type="button" className="gbtn" onClick={()=>google?signIn("google",{callbackUrl:next()}):setErr("Google login isn't set up yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local (see README), or use email below.")}><GLogo/>Continue with Google</button>
      <div className="or"><span>or use email</span></div></>}
    {tab==="register"&&<input required placeholder="Full name" value={f.name} onChange={set("name")}/>}
    <input required type="email" placeholder={tab==="admin"?"Admin email":"Email"} value={f.email} onChange={set("email")}/>
    <input required type="password" minLength={tab==="register"?6:undefined} placeholder="Password" value={f.password} onChange={set("password")}/>
    {tab==="register"&&<input required type="password" placeholder="Confirm password" value={f.confirm} onChange={set("confirm")}/>}
    <button className="btn" disabled={busy}>{busy?"Please wait…":tab==="login"?"Log in":tab==="register"?"Create account":"Sign in as admin"}</button>
    {tab==="admin"&&<p className="hint">Default admin: <b>admin@glow.com</b> / <b>admin123</b> (change in .env.local)</p>}
    {tab==="login"&&<p className="mute">New here? <button type="button" className="linkbtn" onClick={()=>setTab("register")}>Create an account</button></p>}
    {tab==="register"&&<p className="mute">Already registered? <button type="button" className="linkbtn" onClick={()=>setTab("login")}>Log in</button></p>}
    {err&&<p style={{color:"#c0392b"}}>{err}</p>}</form></div>)}
