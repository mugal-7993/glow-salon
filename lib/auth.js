import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import {read,tx} from "./db";
import {verifyPw} from "./password";
import {newUser,ADMIN_EMAIL} from "./users";
export const authOptions={
  secret:process.env.NEXTAUTH_SECRET||"dev-secret-change-me",
  session:{strategy:"jwt"},
  pages:{signIn:"/login"},
  providers:[
    ...(process.env.GOOGLE_CLIENT_ID&&process.env.GOOGLE_CLIENT_SECRET?[GoogleProvider({clientId:process.env.GOOGLE_CLIENT_ID,clientSecret:process.env.GOOGLE_CLIENT_SECRET})]:[]),
    CredentialsProvider({id:"login",name:"Email",credentials:{email:{},password:{}},
      async authorize(c){
        const email=c?.email?.trim().toLowerCase();if(!email||!c?.password)return null;
        const u=(await read("users")).find(x=>x.email===email);
        if(!u||!verifyPw(c.password,u.passHash))return null;
        return {id:u.id,name:u.name,email:u.email,role:"customer"};
      }}),
    CredentialsProvider({id:"admin",name:"Admin",credentials:{email:{},password:{}},
      authorize(c){
        return c?.email?.trim().toLowerCase()===ADMIN_EMAIL()&&c.password===(process.env.ADMIN_PASSWORD||"admin123")
          ?{id:"admin",name:"Administrator",email:ADMIN_EMAIL(),role:"admin"}:null}}),
  ],
  callbacks:{
    async signIn({user,account,profile}){
      if(account?.provider==="google"){
        const email=user.email?.toLowerCase();
        if(!email||profile?.email_verified===false)return false;
        if(email!==ADMIN_EMAIL())await tx(async db=>{
          const users=await db.get("users");
          if(!users.find(u=>u.email===email))users.push(newUser({name:user.name||email.split("@")[0],email,provider:"google"}));
        });
      }
      return true;
    },
    jwt({token,user,account}){
      if(user){
        token.role=user.role||(account?.provider==="google"&&user.email?.toLowerCase()===ADMIN_EMAIL()?"admin":"customer");
        if(user.email)token.email=user.email.toLowerCase();
      }
      return token},
    session({session,token}){session.user.role=token.role||"customer";return session},
  },
};
