import {NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/lib/auth";
import {read} from "@/lib/db";
import {safeUser} from "@/lib/users";
export const dynamic="force-dynamic";
export async function GET(){
  const s=await getServerSession(authOptions);
  if(s?.user?.role!=="admin")return NextResponse.json({error:"Forbidden"},{status:403});
  return NextResponse.json((await read("users")).map(u=>{const x=safeUser(u);delete x.history;delete x.coupons;return x}));
}
