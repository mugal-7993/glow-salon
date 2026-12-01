const U=(id)=>`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;
export const IMG={hero:U("1560066984-138dadb4c035"),hair:U("1522337360788-8b13dee7a37e"),nails:U("1604654894610-df63bc536371"),
facial:U("1570172619644-dfd03ed5d881"),makeup:U("1487412947147-5cebf100ffc2"),spa:U("1544161515-4ab6ce6db874"),colour:U("1580618672591-eb180b1a973f"),cut:U("1595476108010-b4d1f102b1b1")};
export const stylists=[
{id:1,name:"Aanya Kapoor",role:"Senior Hair Stylist",exp:9,rating:4.9,reviews:312,skills:["Haircut","Colour","Keratin"],img:U("1438761681033-6461ffad8d80"),bio:"Award-winning colourist known for natural balayage and precision cuts.",days:"Mon–Sat"},
{id:2,name:"Riya Sharma",role:"Makeup Artist",exp:6,rating:4.8,reviews:208,skills:["Bridal","Party","HD Makeup"],img:U("1494790108377-be9c29b29330"),bio:"Specialist in bridal and editorial looks that last all day.",days:"Tue–Sun"},
{id:3,name:"Simran Kaur",role:"Skin & Facial Expert",exp:7,rating:4.9,reviews:267,skills:["Facial","Cleanup","Peels"],img:U("1489424731084-a5d8b219a5bb"),bio:"Certified aesthetician focused on glowing, healthy skin.",days:"Mon–Fri"},
{id:4,name:"Karan Mehta",role:"Nail & Spa Therapist",exp:5,rating:4.7,reviews:154,skills:["Manicure","Pedicure","Spa"],img:U("1507003211169-0a1dd7228f2d"),bio:"Relaxing spa rituals and detailed nail art.",days:"Wed–Sun"}];
export const cats=["All","Hair","Skin","Nails","Makeup","Packages"];
export const services=[
{id:"s1",cat:"Hair",name:"Haircut & Styling",price:40,mins:45,img:IMG.cut,desc:"Consultation, wash, precision cut and blow-dry."},
{id:"s2",cat:"Hair",name:"Hair Colour & Gloss",price:90,mins:120,img:IMG.colour,desc:"Global colour, highlights or balayage with gloss finish."},
{id:"s3",cat:"Skin",name:"Signature Facial",price:60,mins:60,img:IMG.facial,desc:"Deep cleanse, exfoliation, massage and hydrating mask."},
{id:"s4",cat:"Nails",name:"Gel Manicure",price:35,mins:50,img:IMG.nails,desc:"Shape, cuticle care and long-lasting gel polish."},
{id:"s5",cat:"Makeup",name:"Party Makeup",price:70,mins:60,img:IMG.makeup,desc:"HD makeup with lashes for your special evening."},
{id:"s6",cat:"Skin",name:"Aroma Spa Massage",price:80,mins:60,img:IMG.spa,desc:"Full relaxation massage with essential oils."},
{id:"p1",cat:"Packages",name:"Bridal Glow Package",price:350,mins:240,img:IMG.makeup,hot:true,incl:["Bridal makeup","Hair styling","Facial","Mani + Pedi"],desc:"Everything for the big day."},
{id:"p2",cat:"Packages",name:"Self-Care Day",price:150,mins:180,img:IMG.spa,incl:["Facial","Head massage","Manicure","Pedicure"],desc:"A full day of pampering."},
{id:"p3",cat:"Packages",name:"Hair Revival",price:130,mins:150,img:IMG.hair,incl:["Keratin treatment","Haircut","Deep conditioning"],desc:"Repair, smooth and shine."}];
export const plans=[
{name:"Free",price:0,off:0,mult:1,perks:["1 point per $1","Online booking","Birthday wishes"]},
{name:"Glow",price:29,off:10,mult:1.5,pop:true,perks:["10% off every service","1.5x reward points","Priority time slots","Free add-on monthly"]},
{name:"VIP",price:59,off:20,mult:2,perks:["20% off every service","2x reward points","Free monthly blow-dry","Birthday treat & early access"]}];
export const rewards=[
{id:"r1",name:"$10 Off Voucher",cost:100,flat:10},{id:"r2",name:"Free Hair Spa",cost:300,flat:40},{id:"r3",name:"Free Signature Facial",cost:500,flat:60}];
export const tiers=[{n:"Silver",min:0},{n:"Gold",min:500},{n:"Platinum",min:1500}];
export const slots=["10:00","11:00","12:30","14:00","15:30","17:00","18:30"];
export const promos={GLOW10:10,FIRST15:15};
export const reviews=[
{n:"Priya S.",t:"Aanya transformed my hair! The membership pays for itself with the discounts.",r:5},
{n:"Neha K.",t:"Booking took 30 seconds and the bridal package was flawless.",r:5},
{n:"Rahul M.",t:"Love the rewards. Already redeemed two free facials!",r:5}];
export const tierOf=p=>[...tiers].reverse().find(t=>p>=t.min);
