"use client";
import {useState,useCallback} from "react";
export function Img({src,alt="",className="",style}){
  const [bad,setBad]=useState(false);
  return bad?<div className={"ph "+className} style={style}/>:<img src={src} alt={alt} className={className} style={style} loading="lazy" onError={()=>setBad(true)}/>;
}
export function useToast(){
  const [m,setM]=useState("");
  const show=useCallback(t=>{setM(t);setTimeout(()=>setM(""),2800)},[]);
  return [m?<div className="toast">{m}</div>:null,show];
}
// Fractional stars: 4.6 fills 92% of the row
export const Stars=({n=5})=><span className="stars2" style={{"--p":Math.max(0,Math.min(100,n/5*100))+"%"}} title={n+" / 5"}>★★★★★</span>;
export function RatingInput({value,onChange}){
  const [h,setH]=useState(0);
  return <span className="rin">{[1,2,3,4,5].map(i=><button type="button" key={i} className={i<=(h||value)?"on":""} aria-label={i+" star"}
    onMouseEnter={()=>setH(i)} onMouseLeave={()=>setH(0)} onClick={()=>onChange(i)}>★</button>)}</span>;
}
