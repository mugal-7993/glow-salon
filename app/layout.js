import "./globals.css";
import Link from "next/link";
import {Playfair_Display,Inter} from "next/font/google";
import Providers from "@/components/Providers";
import Nav from "@/components/Nav";
const pf=Playfair_Display({subsets:["latin"],variable:"--serif"});
const inter=Inter({subsets:["latin"],variable:"--sans"});
export const metadata={title:"Glow Salon – Beauty Booking & Membership",description:"Book stylists, join memberships and earn rewards."};
export default function Root({children}){return(<html lang="en"><body className={pf.variable+" "+inter.variable}><Providers>
<Nav/>{children}
<footer className="foot"><div><b className="logo">Glow<span>.</span></b><p>Beauty, booked beautifully.</p></div>
<div><b>Explore</b><Link href="/services">Services</Link><Link href="/stylists">Stylists</Link><Link href="/book">Book</Link></div>
<div><b>Visit us</b><p>12 Rose Avenue, Phagwara<br/>Mon–Sun · 10am – 8pm</p></div></footer>
<p className="copy">© 2026 Glow Salon. All rights reserved.</p></Providers></body></html>)}
