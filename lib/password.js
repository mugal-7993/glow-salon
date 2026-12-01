import {randomBytes,scryptSync,timingSafeEqual} from "crypto";
export const hashPw=p=>{const s=randomBytes(16).toString("hex");return s+":"+scryptSync(p,s,64).toString("hex")};
export const verifyPw=(p,h)=>{
  if(!h||!p)return false;
  const [s,k]=h.split(":");if(!s||!k)return false;
  const a=Buffer.from(k,"hex"),b=scryptSync(p,s,64);
  return a.length===b.length&&timingSafeEqual(a,b);
};
