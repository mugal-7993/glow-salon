export const newUser=({name,email,passHash=null,provider="local"})=>({
  id:"u"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
  name,email,passHash,provider,plan:"Free",points:0,history:[],coupons:[],usedPromos:[],createdAt:new Date().toISOString()});
export const safeUser=u=>{const {passHash,...r}=u;return {...r,hasPassword:!!passHash}};
export const ADMIN_EMAIL=()=>(process.env.ADMIN_EMAIL||"admin@glow.com").toLowerCase();
