import {stylists} from "./data";
import {read} from "./db";
const r1=n=>Math.round(n*10)/10;
// Starting ratings in data.js count as the "prior"; every new review is blended in live.
export function summarize(reviews){
  const out={};let sum=0,n=0;
  for(const s of stylists){
    const mine=reviews.filter(r=>r.stylist===s.id),add=mine.reduce((a,r)=>a+r.rating,0);
    const cnt=s.reviews+mine.length,tot=s.rating*s.reviews+add;
    out[s.id]={avg:r1(tot/cnt),count:cnt,real:mine.length,dist:[5,4,3,2,1].map(k=>mine.filter(r=>r.rating===k).length)};
    sum+=tot;n+=cnt;
  }
  return {stylists:out,overall:{avg:r1(sum/n),count:n}};
}
export async function getStats(){return summarize(await read("reviews"))}
export const publicReview=(r,admin=false)=>({id:r.id,stylist:r.stylist,rating:r.rating,comment:r.comment,name:r.name,service:r.service||"",date:r.date,...(admin?{userEmail:r.userEmail}:{})});
