import { useState, useEffect, useRef } from "react";
import { supabase } from "./supabaseClient";


// ── CONSTANTS ──
const LATEST_DRAW = { date:"Mar 16, 2026", drawId:"Period 6", firstPrize:"534782", twoDigits:"82", threeDigits:["923","456","534","782"], prizePool:"฿6,000,000" };
const HISTORICAL_DRAWS = [
  LATEST_DRAW,
  {id:1,date:"Mar 01, 2026",drawId:"Period 5",firstPrize:"691234",twoDigits:"34",threeDigits:["691","234","567","890"],prizePool:"฿6,000,000"},
  {id:2,date:"Feb 16, 2026",drawId:"Period 4",firstPrize:"428604",twoDigits:"12",threeDigits:["095","604","428","112"],prizePool:"฿6,000,000"},
  {id:3,date:"Feb 01, 2026",drawId:"Period 3",firstPrize:"159231",twoDigits:"34",threeDigits:["123","456","789","012"],prizePool:"฿6,000,000"},
  {id:4,date:"Jan 16, 2026",drawId:"Period 2",firstPrize:"071425",twoDigits:"89",threeDigits:["987","654","321","098"],prizePool:"฿6,000,000"},
  {id:5,date:"Jan 01, 2026",drawId:"Period 1",firstPrize:"382910",twoDigits:"56",threeDigits:["555","444","333","222"],prizePool:"฿6,000,000"},
];
const HOT_TRENDING = [
  {number:"428604",source:"Ai Khun Mon + Wat Kham Chanod",matchScore:98,price:80},
  {number:"888888",source:"Ai Potato + Wat Chedi",matchScore:96,price:80},
  {number:"123456",source:"Ai Mae Nam Nueng",matchScore:95,price:80},
  {number:"112095",source:"Ai Arjan Noo",matchScore:92,price:80},
  {number:"222222",source:"Ai Kub Kao Kub Pla-Oh",matchScore:90,price:80},
  {number:"777777",source:"Ai Potato",matchScore:89,price:80},
];
const ALL_TICKETS = ["428604","159231","112233","445566","382910","901234","071425","778899","567890","223344","334455","556677","667788","889900","123456","654321","111222","333444","555666","777888","998877","665544","443322","221100","009988","887766","112345","234567","345678","456789","567891","678912","789123","891234","912345","102030","203040","304050","405060","506070"];
const HOT_LIST = ["428604","112233","445566","778899","159231","223344","334455","556677","667788","889900"];
const AI_LIST  = ["123456","234567","345678","456789","567890","678901","789012","890123","901234","012345"];
const BUNDLES = [
  {id:"b3",label:"3 Tickets Bundle", price:228,orig:240,save:"5%", tickets:["428604","112233","382910"],hot:[false,false,false]},
  {id:"b4",label:"4 Tickets Bundle", price:298,orig:320,save:"7%", tickets:["428604","159231","112233","382910"],hot:[false,false,false,false]},
  {id:"b5",label:"5 Tickets Bundle", price:360,orig:400,save:"10%",tickets:["428604","159231","112233","445566","382910"],hot:[false,false,false,false,false]},
  {id:"b6",label:"6 Tickets Bundle", price:418,orig:480,save:"13%",tickets:["428604","159231","112233","445566","382910","901234"],best:true,hot:[false,false,false,false,false,false]},
  {id:"b7",label:"7 Tickets Bundle", price:476,orig:560,save:"15%",tickets:["428604","159231","071425","112233","445566","778899","382910"],hot:[false,false,false,false,false,false,false]},
  {id:"b8",label:"8 Tickets Bundle", price:525,orig:640,save:"18%",tickets:["428604","159231","071425","112233","445566","778899","382910","901234"],hot:[false,false,false,false,false,false,false,false]},
];
const PREMIUM_BUNDLE = {
  label:"Premium 6-Ticket Bundle with Trending Numbers",
  desc:"✨ Specially curated HOT numbers with high-frequency trends",
  price:360, orig:480, save:"25%",
  tickets:["428604","112233","445566","778899","159231","223344"],
};
const FAVORITES = [
  {id:1,name:"Thai 6-Digit Lucky",numbers:["428604"],type:"6-digit",autoPlay:true,lastBought:"Feb 16, 2026",nextDraw:"Apr 1, 2026"},
  {id:2,name:"Favorite 2-Digits",numbers:["12","34","89"],type:"2-digit",autoPlay:false,lastBought:"Feb 01, 2026",nextDraw:"Apr 1, 2026"},
  {id:3,name:"Lucky 3-Digits",numbers:["095","604"],type:"3-digit",autoPlay:true,lastBought:"Feb 16, 2026",nextDraw:"Apr 1, 2026"},
];
const CUSTOMERS = [
  {id:1,name:"Somchai Thananon",email:"somchai.t@email.com",phone:"+66 81 234 5678",totalPurchases:45,totalSpent:"฿3,600",lastPurchase:"2 days ago",favoriteCategory:"2-Digit",status:"vip"},
  {id:2,name:"Nattaya Pimchan",email:"nattaya.p@email.com",phone:"+66 82 345 6789",totalPurchases:28,totalSpent:"฿2,240",lastPurchase:"1 day ago",favoriteCategory:"3-Digit Front",status:"active"},
  {id:3,name:"Kittipong Saetang",email:"kittipong.s@email.com",phone:"+66 83 456 7890",totalPurchases:67,totalSpent:"฿5,360",lastPurchase:"Today",favoriteCategory:"6-Digit",status:"vip"},
  {id:4,name:"Pranee Wongsuwan",email:"pranee.w@email.com",phone:"+66 84 567 8901",totalPurchases:12,totalSpent:"฿960",lastPurchase:"5 days ago",favoriteCategory:"AI Smart Pick",status:"regular"},
  {id:5,name:"Arun Chaiyaporn",email:"arun.c@email.com",phone:"+66 85 678 9012",totalPurchases:34,totalSpent:"฿2,720",lastPurchase:"3 days ago",favoriteCategory:"3-Digit Back",status:"active"},
];
const INVENTORY = [
  {id:1,number:"428604",stock:15,sold:89,velocity:"fast",daysInStock:2,trend:"+45%"},
  {id:2,number:"112233",stock:8,sold:76,velocity:"fast",daysInStock:3,trend:"+38%"},
  {id:3,number:"159231",stock:12,sold:65,velocity:"fast",daysInStock:4,trend:"+32%"},
  {id:4,number:"445566",stock:18,sold:52,velocity:"medium",daysInStock:5,trend:"+15%"},
  {id:5,number:"778899",stock:25,sold:34,velocity:"medium",daysInStock:8,trend:"+8%"},
  {id:6,number:"998877",stock:45,sold:8,velocity:"slow",daysInStock:18,trend:"-2%"},
  {id:7,number:"556677",stock:52,sold:5,velocity:"slow",daysInStock:22,trend:"-5%"},
];
const CELEBRITIES = [
  {id:1,name:"Ai Potato",role:"Thai Rock Legend",numbers:["88","777"],status:"LIVE",viewers:"38.9K",color:"#22c55e"},
  {id:2,name:"Ai Kub Kao Kub Pla-Oh",role:"Thai Cooking Creator",numbers:["22","222"],status:"LIVE",viewers:"31.5K",color:"#3b82f6"},
  {id:3,name:"Ai Mae Nam Nueng",role:"Top Prediction Influencer",numbers:["12","34","56"],status:"LIVE",viewers:"45.2K",color:"#ec4899"},
  {id:4,name:"Ai Khun Mon",role:"Numerology Master",numbers:["428","604"],status:"OFFLINE",viewers:"12.8K",color:"#eab308"},
];
const SOCIAL_POSTS = [
  {id:1,source:"Ai Wat Kham Chanod",title:"Secret Candle Pattern Revealed",numbers:["42","428","604"],likes:"12K",comments:"4.5K",time:"2h ago",network:"Facebook",color:"#1d4ed8"},
  {id:2,source:"Ai TikTok Lucky Thailand",title:"Smart AI Analysis Live Stream",numbers:["12","34","56"],likes:"8.2K",comments:"2.1K",time:"5h ago",network:"TikTok",color:"#111"},
  {id:3,source:"Ai Instagram Lottery Gems",title:"Golden Aura Prediction",numbers:["88","888"],likes:"5.1K",comments:"1.2K",time:"8h ago",network:"Instagram",color:"#e1306c"},
  {id:4,source:"Ai Lottery Master Thailand",title:"Digital Fortune Analysis",numbers:["095","112","334"],likes:"15.3K",comments:"5.8K",time:"3h ago",network:"Facebook",color:"#1d4ed8"},
];
const LIVE_TICKER = [
  "Ai Mae Nam Nueng just released set 12-34-56",
  "Wat Kham Chanod board updated with 428-604",
  "AI Smart Pick probability for 888 increased to 96%",
  "Trending on TikTok: #ThaiLottery2026",
];
const BUYER_NAV = [
  {id:"marketplace",label:"Ticket Marketplace",icon:"ticket"},
  {id:"social",label:"Social & Celeb Live",icon:"crown"},
  {id:"history",label:"Lottery History",icon:"history"},
  {id:"insights",label:"Personal Insights",icon:"bar"},
];
const SELLER_NAV = [
  {id:"inventory",label:"Inventory Analytics",icon:"pkg"},
  {id:"financial",label:"Financial Overview",icon:"dollar"},
  {id:"seller_ai",label:"AI Sales Assistant",icon:"bot"},
  {id:"customers",label:"Customer Channel",icon:"users"},
];

// ── ICONS ──
const PATHS = {
  ticket:"M2 9a3 3 0 010-6h20a3 3 0 010 6M2 15a3 3 0 000 6h20a3 3 0 000-6",
  trophy:"M6 9H4.5a2.5 2.5 0 010-5H6m12 5h1.5a2.5 2.5 0 000-5H18m-9 12h6m-3-3v3M6 4h12v7a6 6 0 01-12 0V4z",
  cart:"M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zm10 4H8",
  search:"M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0",
  bot:"M12 2a2 2 0 012 2v1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1v8a2 2 0 01-2 2H8a2 2 0 01-2-2V9H5a1 1 0 01-1-1V6a1 1 0 011-1h3V4a2 2 0 012-2z",
  sparkles:"M12 3l1.8 3.6L18 8l-3.6 1.8L13 14l-1.8-3.6L8 9l3.6-1.8L12 3z",
  star:"M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  x:"M18 6L6 18M6 6l12 12",
  chevR:"M9 18l6-6-6-6", chevL:"M15 18l-6-6 6-6", chevUp:"M18 15l-6-6-6 6", chevDown:"M6 9l6 6 6-6",
  flame:"M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 2.5z",
  pkg:"M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z",
  zap:"M13 2L3 14h9l-1 8 10-12h-9l1-8z",
  users:"M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m22 0v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75",
  check:"M20 6L9 17l-5-5",
  heart:"M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z",
  trash:"M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2",
  calendar:"M3 9h18M16 3v4M8 3v4M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  history:"M3 3v5h5M3.05 13A9 9 0 1021 12",
  trending:"M23 6l-9.5 9.5-5-5L1 18",
  dollar:"M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6",
  percent:"M19 5L5 19M6 6a1 1 0 102 0 1 1 0 00-2 0zm10 10a1 1 0 102 0 1 1 0 00-2 0z",
  shield:"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  send:"M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z",
  eye:"M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zm10 3a3 3 0 100-6 3 3 0 000 6z",
  phone:"M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 11.5 2 2 0 012.18 1h3a2 2 0 012 1.72c.127.96.361 1.9.7 2.81a2 2 0 01-.45 2.11L6.91 8.67a16 16 0 006.72 6.72l1.56-1.56a2 2 0 012.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0122 16.92z",
  bar:"M18 20V10M12 20V4M6 20v-6",
  crown:"M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm1 16h18",
  msgSq:"M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z",
  plus:"M12 5v14M5 12h14",
  bell:"M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0",
  logout:"M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9",
  filter:"M22 3H2l8 9.46V19l4 2v-8.54L22 3",
  video:"M23 7l-7 5 7 5V7zM1 5h15a2 2 0 012 2v10a2 2 0 01-2 2H1",
  info:"M12 22a10 10 0 110-20 10 10 0 010 20zm0-7v-4m0-4h.01",
  map:"M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z M12 10a1 1 0 100-2 1 1 0 000 2z",
  pencil:"M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z",
  activity:"M22 12h-4l-3 9L9 3l-3 9H2",
  more:"M12 5a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z",
};

function Ic({ n, s = 16, c = "" }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={c}>
      <path d={PATHS[n] || ""} />
    </svg>
  );
}


// ── HELPERS ──
function pad(n) { return String(n).padStart(2, "0"); }

function useCountdown() {
  function get() {
    const now = new Date(), y = now.getFullYear(), m = now.getMonth();
    const d1 = new Date(y, m, 1, 15, 30), d16 = new Date(y, m, 16, 15, 30);
    const next = now < d1 ? d1 : now < d16 ? d16 : new Date(y, m + 1, 1, 15, 30);
    const diff = next - now;
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return { days: Math.floor(diff / 86400000), hours: Math.floor((diff / 3600000) % 24), minutes: Math.floor((diff / 60000) % 60), seconds: Math.floor((diff / 1000) % 60) };
  }
  const [t, setT] = useState(get());
  useEffect(() => { const id = setInterval(() => setT(get()), 1000); return () => clearInterval(id); }, []);
  return t;
}

// ── SHARED UI ──
function Toggle({ on, onChange }) {
  return (
    <button onClick={() => onChange(!on)} className={`w-12 h-6 rounded-full relative flex items-center transition-colors ${on ? "bg-red-600" : "bg-neutral-200"}`}>
      <div className={`w-5 h-5 bg-white rounded-full shadow-sm absolute transition-all ${on ? "left-[26px]" : "left-[2px]"}`} />
    </button>
  );
}

function StatCard({ title, value, icon, iconBg, badge, badgeColor = "green" }) {
  const bmap = { green: "bg-green-100 text-green-700", blue: "bg-blue-100 text-blue-700", amber: "bg-amber-100 text-amber-700", red: "bg-red-100 text-red-700" };
  return (
    <div className="bg-white border border-neutral-200 p-5 rounded-2xl shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className={`p-3 rounded-xl ${iconBg}`}>{icon}</div>
        {badge && <span className={`text-xs font-bold px-2 py-1 rounded-full ${bmap[badgeColor]}`}>{badge}</span>}
      </div>
      <p className="text-neutral-500 text-xs font-medium">{title}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}

function CartSidebar({ cart, onRemove, onClose, onCheckoutSuccess }) {
  const total = cart.reduce((s, i) => s + i.price, 0);
  const [step, setStep] = useState("cart");
  const [method, setMethod] = useState("promptpay");

  if (step === "success") return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white w-full max-w-sm h-full flex flex-col shadow-2xl items-center justify-center p-8 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <Ic n="check" s={40} c="text-green-600" />
        </div>
        <h2 className="text-2xl font-black text-neutral-900 mb-2">ชำระเงินสำเร็จ!</h2>
        <p className="text-neutral-500 text-sm mb-1">ยอดชำระ <span className="font-black text-neutral-800">฿{total.toLocaleString()}</span></p>
        <p className="text-neutral-400 text-xs mb-8">ล็อตเตอรี่ของคุณถูกบันทึกแล้ว ระบบจะแจ้งผลหลังวันออกรางวัล</p>
        <button onClick={onClose} className="w-full bg-neutral-900 hover:bg-neutral-800 text-white py-3 rounded-xl font-black">ปิด</button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white w-full max-w-sm h-full flex flex-col shadow-2xl">

        {/* Header */}
        <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
          {step === "payment"
            ? <div className="flex items-center gap-2">
                <button onClick={() => setStep("cart")} className="p-1.5 hover:bg-neutral-100 rounded-lg"><Ic n="chevL" s={18} c="text-neutral-500" /></button>
                <h2 className="font-black text-lg">ชำระเงิน</h2>
              </div>
            : <div className="flex items-center gap-3"><Ic n="cart" s={20} c="text-red-600" /><h2 className="font-black text-lg">ตะกร้า ({cart.length})</h2></div>
          }
          <button onClick={onClose} className="w-8 h-8 bg-neutral-100 hover:bg-neutral-200 rounded-lg flex items-center justify-center"><Ic n="x" s={16} c="text-neutral-600" /></button>
        </div>

        {/* STEP: CART */}
        {step === "cart" && (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.length === 0
                ? <div className="text-center py-16"><Ic n="cart" s={40} c="text-neutral-200 mx-auto mb-4" /><p className="text-neutral-400 font-bold">ตะกร้าว่างเปล่า</p></div>
                : cart.map((item, i) => (
                  <div key={i} className="bg-neutral-50 rounded-xl p-4 flex items-center justify-between border border-neutral-200">
                    <div><p className="font-mono font-black text-sm">{String(item.number).slice(0, 14)}</p><p className="text-xs text-neutral-500">{item.type}</p></div>
                    <div className="flex items-center gap-3"><p className="font-black text-red-600">฿{item.price}</p><button onClick={() => onRemove(i)} className="p-1.5 text-neutral-400 hover:text-red-500 rounded-lg"><Ic n="x" s={14} /></button></div>
                  </div>
                ))
              }
            </div>
            {cart.length > 0 && (
              <div className="p-5 border-t border-neutral-200">
                <div className="flex items-center justify-between mb-4"><span className="font-bold text-neutral-700">ยอดรวม</span><span className="text-2xl font-black">฿{total.toLocaleString()}</span></div>
                <button onClick={() => setStep("payment")}
                  className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white py-3.5 rounded-xl font-black text-base shadow-lg shadow-red-200 transition-all">
                  ดำเนินการชำระเงิน →
                </button>
              </div>
            )}
          </>
        )}

        {/* STEP: PAYMENT */}
        {step === "payment" && (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Order summary */}
              <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-100">
                <p className="text-xs font-black text-neutral-400 uppercase tracking-widest mb-3">สรุปคำสั่งซื้อ</p>
                <div className="space-y-1.5">
                  {cart.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="font-mono font-bold text-neutral-700">{String(item.number).slice(0, 10)}</span>
                      <span className="font-bold">฿{item.price}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-base font-black pt-2 border-t border-neutral-200 mt-2">
                    <span>ยอดรวม</span><span className="text-red-600">฿{total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Payment method */}
              <div>
                <p className="text-sm font-black text-neutral-800 mb-3">เลือกช่องทางชำระเงิน</p>
                <div className="space-y-2">
                  {[
                    { id: "promptpay", label: "PromptPay",            sub: "QR Code · โอนทันที",    emoji: "📱" },
                    { id: "card",      label: "บัตรเครดิต / เดบิต", sub: "Visa, Mastercard",       emoji: "💳" },
                    { id: "wallet",    label: "LottoPhy Wallet",      sub: "ยอดคงเหลือ ฿1,240",    emoji: "👛" },
                  ].map(m => (
                    <button key={m.id} onClick={() => setMethod(m.id)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${method === m.id ? "border-red-500 bg-red-50" : "border-neutral-200 hover:border-red-200 bg-white"}`}>
                      <span className="text-2xl">{m.emoji}</span>
                      <div className="flex-1 text-left">
                        <p className="text-sm font-black text-neutral-800">{m.label}</p>
                        <p className="text-xs text-neutral-400">{m.sub}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${method === m.id ? "border-red-500 bg-red-500" : "border-neutral-300"}`}>
                        {method === m.id && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* PromptPay QR mock */}
              {method === "promptpay" && (
                <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 text-center">
                  <div className="w-36 h-36 bg-white border-2 border-neutral-200 rounded-xl mx-auto mb-3 flex items-center justify-center overflow-hidden">
                    <div className="grid grid-cols-7 gap-0.5 p-2">
                      {[1,1,1,1,1,1,1, 1,0,0,0,0,0,1, 1,0,1,1,1,0,1, 1,0,1,0,1,0,1, 1,0,1,1,1,0,1, 1,0,0,0,0,0,1, 1,1,1,1,1,1,1].map((v,i)=>(
                        <div key={i} className={`w-4 h-4 rounded-sm ${v ? "bg-neutral-900" : "bg-white"}`}/>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs font-black text-neutral-700">สแกน QR เพื่อชำระ ฿{total}</p>
                  <p className="text-[10px] text-neutral-400 mt-1">หมดอายุใน 10 นาที</p>
                </div>
              )}

              {method === "card" && (
                <div className="space-y-3">
                  <div><p className="text-xs font-bold text-neutral-500 mb-1">หมายเลขบัตร</p><input className="w-full px-4 py-2.5 border-2 border-neutral-200 focus:border-red-400 rounded-xl outline-none font-mono" placeholder="0000 0000 0000 0000" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><p className="text-xs font-bold text-neutral-500 mb-1">วันหมดอายุ</p><input className="w-full px-4 py-2.5 border-2 border-neutral-200 focus:border-red-400 rounded-xl outline-none" placeholder="MM/YY" /></div>
                    <div><p className="text-xs font-bold text-neutral-500 mb-1">CVV</p><input className="w-full px-4 py-2.5 border-2 border-neutral-200 focus:border-red-400 rounded-xl outline-none" placeholder="123" /></div>
                  </div>
                </div>
              )}

              {method === "wallet" && (
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 flex items-center gap-3">
                  <span className="text-2xl">👛</span>
                  <div><p className="text-sm font-black text-purple-900">LottoPhy Wallet</p><p className="text-xs text-purple-600">ยอดคงเหลือ ฿1,240 · จะตัด ฿{total}</p></div>
                </div>
              )}
            </div>

            <div className="p-5 border-t border-neutral-200">
              <button onClick={() => { onCheckoutSuccess(cart); setStep("success"); }}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white py-3.5 rounded-xl font-black text-base shadow-lg shadow-green-200 transition-all flex items-center justify-center gap-2">
                <Ic n="check" s={20} /> ยืนยันชำระเงิน ฿{total.toLocaleString()}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── MARKETPLACE SUB-COMPONENTS ──

function FortuneModal({ onClose, addToCart, onReserve }) {
  const [spinning, setSpinning] = useState(true);
  const [result, setResult] = useState(null);
  const [deg, setDeg] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      setResult(ALL_TICKETS[Math.floor(Math.random() * ALL_TICKETS.length)]);
      setSpinning(false);
    }, 2000);
    const a = setInterval(() => setDeg(d => d + 25), 50);
    return () => { clearTimeout(t); clearInterval(a); };
  }, []);

  // เช็คว่าเลขนี้มีใน inventory หรือไม่
  const inStock = result ? ALL_TICKETS.includes(result) && INVENTORY.some(i => i.number === result && i.stock > 0) : false;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => !spinning && onClose()}>
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="p-10 text-center">
          {spinning ? (
            <>
              <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 flex items-center justify-center shadow-xl"
                style={{ transform: `rotate(${deg}deg)`, transition: "transform 50ms linear" }}>
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center">
                  <Ic n="sparkles" s={24} c="text-orange-500" />
                </div>
              </div>
              <h2 className="text-2xl font-black mb-2">Spinning the Wheel...</h2>
              <p className="text-neutral-600">Fortune is choosing your lucky number!</p>
            </>
          ) : (
            <>
              <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Ic n="trophy" s={44} c="text-white" />
              </div>
              <h2 className="text-2xl font-black mb-2">Your Lucky Number!</h2>

              {/* Result box */}
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-400 rounded-2xl p-8 mb-4">
                <p className="text-5xl font-mono font-black tracking-[0.3em] text-neutral-900 mb-2">{result}</p>
                <p className="text-xs font-bold text-yellow-600 uppercase tracking-wider">6-Digit Lottery Number</p>
              </div>

              {/* Stock status badge */}
              {inStock ? (
                <div className="flex items-center justify-center gap-2 mb-5">
                  <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-xl text-sm font-black">
                    <Ic n="check" s={16} /> มีในสต็อก — พร้อมซื้อได้เลย!
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 mb-5">
                  <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2 rounded-xl text-sm font-black">
                    <Ic n="info" s={16} /> ไม่มีในสต็อกขณะนี้ — สามารถจองล่วงหน้าได้
                  </div>
                </div>
              )}

              {/* Conditional action button */}
              {inStock ? (
                <button
                  onClick={() => { addToCart(result, 80, "Fortune Wheel"); onClose(); }}
                  className="w-full bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-white px-6 py-3.5 rounded-xl font-black text-base flex items-center justify-center gap-2 mb-3 shadow-lg shadow-yellow-200 transition-all">
                  <Ic n="cart" s={20} /> Add to Cart — ฿80
                </button>
              ) : (
                <button
                  onClick={() => { onReserve(result); onClose(); }}
                  className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white px-6 py-3.5 rounded-xl font-black text-base flex items-center justify-center gap-2 mb-3 shadow-lg shadow-purple-200 transition-all">
                  <Ic n="star" s={20} /> จองเลขนี้
                </button>
              )}

              <button onClick={onClose} className="w-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-6 py-3 rounded-xl font-bold transition-all">ปิด</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function CheckPrizeModal({ onClose }) {
  const [num, setNum] = useState("");
  const [res, setRes] = useState(null);
  function check() {
    if (num === LATEST_DRAW.firstPrize) setRes({ win: true, prize: "1st Prize — ฿6,000,000 🎉" });
    else if (LATEST_DRAW.threeDigits.slice(0, 2).includes(num.slice(-3))) setRes({ win: true, prize: "3-Digit Front — ฿4,000" });
    else if (LATEST_DRAW.threeDigits.slice(2).includes(num.slice(-3))) setRes({ win: true, prize: "3-Digit Last — ฿4,000" });
    else if (LATEST_DRAW.twoDigits === num.slice(-2)) setRes({ win: true, prize: "2-Digit — ฿2,000" });
    else setRes({ win: false });
  }
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-red-50 rounded-xl flex items-center justify-center border border-red-100"><Ic n="search" s={20} c="text-red-600" /></div>
              <div><p className="font-black text-neutral-900">Check Prize</p><p className="text-xs text-neutral-500">{LATEST_DRAW.date} Draw</p></div>
            </div>
            <button onClick={onClose} className="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center"><Ic n="x" s={16} c="text-neutral-600" /></button>
          </div>
          <input
            className="w-full px-4 py-3 rounded-xl border-2 border-neutral-200 focus:border-red-600 outline-none text-2xl font-mono font-black tracking-widest text-center mb-1"
            maxLength={6} value={num}
            onChange={e => { setNum(e.target.value.replace(/\D/g, "").slice(0, 6)); setRes(null); }}
            placeholder="000000"
          />
          <p className="text-xs text-neutral-400 text-center mb-5">
            {num.length}/6 digits — try <span className="font-mono font-black text-red-500">{LATEST_DRAW.firstPrize}</span>
          </p>
          <button onClick={check} disabled={num.length !== 6}
            className="w-full bg-gradient-to-r from-red-600 to-red-700 disabled:from-neutral-300 disabled:to-neutral-400 text-white py-3 rounded-xl font-black flex items-center justify-center gap-2">
            <Ic n="search" s={18} /> Check My Number
          </button>
          {res && (
            <div className={`mt-5 p-4 rounded-xl border-2 ${res.win ? "bg-green-50 border-green-300" : "bg-neutral-50 border-neutral-200"}`}>
              {res.win
                ? <><p className="font-black text-green-700 text-lg">Congratulations! 🎉</p><p className="text-neutral-700 font-bold mt-1">Won: <span className="text-green-600">{res.prize}</span></p></>
                : <><p className="font-black text-neutral-700">No Prize</p><p className="text-neutral-500 text-sm mt-1">Number {num} did not win.</p></>
              }
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AIDreamSection({ addToCart, role }) {
  const [chatHistory, setChatHistory] = useState([]);
  const [dream, setDream] = useState("");
  const [dreamUsage, setDreamUsage] = useState(0);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // ดึงประวัติเก่าจาก Database ตอนโหลดหน้าเว็บครั้งแรก
  useEffect(() => {
    async function fetchHistory() {
      const { data, error } = await supabase
        .from('dream_history')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5); // ดึงมาแค่ 5 รายการล่าสุด

      if (data && data.length > 0) {
        // แปลงข้อมูลจาก DB ให้อยู่ในรูปแบบที่ Chat UI เข้าใจ
        const historyFormat = [];
        // เรียงจากเก่าไปใหม่ เพื่อให้แสดงในแชทถูกต้อง
        data.reverse().forEach(item => {
          historyFormat.push({ type: "user", msg: item.dream_text });
          historyFormat.push({ type: "ai", msgHtml: formatMarkdown(item.ai_response), tickets: item.tickets });
        });
        setChatHistory(historyFormat);
      }
    }
    fetchHistory();
  }, []);

  const formatMarkdown = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<span class="font-bold text-red-600">$1</span>')
      .replace(/\n/g, '<br/>');
  };

  async function generateDream() {
    if (!dream.trim()) return;
    if (role === "guest" && dreamUsage >= 3) { setShowUpgrade(true); return; }

    const userDream = dream;
    setDream("");
    
    setChatHistory(h => [...h, { type: "user", msg: userDream }]);
    setIsLoading(true);

    try {
      // 1. เรียกใช้งาน Edge Function ที่อยู่บน Supabase
      const { data, error } = await supabase.functions.invoke('dream-interpreter', {
        body: { dream: userDream }
      });

      if (error) throw error;

      // 2. นำผลลัพธ์มาแสดงหน้าจอ
      setChatHistory(h => [...h, { 
        type: "ai", 
        msgHtml: formatMarkdown(data.aiResponse), 
        tickets: data.tickets 
      }]);
      
      if (role === "guest") setDreamUsage(u => u + 1);

      // 3. บันทึกข้อมูลลง Database!
      await supabase.from('dream_history').insert([
        { 
          dream_text: userDream, 
          ai_response: data.aiResponse, 
          tickets: data.tickets 
        }
      ]);

    } catch (error) {
      console.error("Supabase Error:", error);
      setChatHistory(h => [...h, { type: "ai", msgHtml: "⚠️ <span class='text-red-500'>แม่หมอสัมผัสได้ถึงพลังงานบางอย่างขัดข้อง ขออภัยด้วยนะคะ</span>" }]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="bg-white rounded-3xl border border-blue-200 overflow-hidden">
      <div className="p-6 border-b border-blue-200 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-500 rounded-xl flex items-center justify-center text-xl">🔮</div>
          <div>
            <h2 className="text-lg font-black text-gray-900">แม่หมอทำนายฝัน</h2>
            <p className="text-xs text-red-500 font-bold">Powered by Gemini 2.5 Flash</p>
          </div>
        </div>
        {role === "guest" && (
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600">Usage:</span>
              <span className={`text-sm font-black ${dreamUsage >= 3 ? "text-red-600" : "text-gray-900"}`}>{dreamUsage}/3</span>
            </div>
            <button onClick={() => setShowUpgrade(true)} className="bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
              <Ic n="lock" s={11} /> Unlock Unlimited
            </button>
          </div>
        )}
      </div>

      <div className="p-6 space-y-4 min-h-[120px] bg-red-50/30">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center flex-shrink-0 text-sm">🔮</div>
          <div className="bg-red-50 border border-red-100 rounded-2xl rounded-tl-none px-4 py-3 max-w-md">
            <p className="text-sm text-gray-800 mb-2 font-medium">สวัสดีค่ะ! แม่หมอยินดีตีความความฝัน และแปลงเป็นเลขมงคลให้คุณ เล่าให้แม่หมอฟังได้เลยค่ะ!</p>
            <div className="bg-white rounded-lg px-3 py-2 border border-red-100">
              <p className="text-xs text-red-600 font-bold mb-1">ตัวอย่าง:</p>
              {["ฝันเห็นงูตัวใหญ่สีดำ", "ฝันว่าน้ำท่วมบ้าน", "ฝันว่าพ่อมาหา"].map(e => (
                <p key={e} className="text-xs text-gray-600">• "{e}"</p>
              ))}
            </div>
          </div>
        </div>

        {chatHistory.map((item, i) => (
          <div key={i}>
            {item.type === "user" ? (
              <div className="flex items-start gap-3 justify-end">
                <div className="bg-red-500 rounded-2xl rounded-tr-none px-4 py-3 max-w-md shadow-sm">
                  <p className="text-sm text-white">{item.msg}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 flex-col sm:flex-row">
                <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center flex-shrink-0 text-sm">✨</div>
                <div className="bg-white border-2 border-red-100 shadow-sm rounded-2xl rounded-tl-none px-5 py-4 flex-1">
                  {/* แสดงผลข้อความจากแม่หมอ (รองรับ HTML) */}
                  <div 
                    className="text-sm text-gray-800 mb-4 leading-relaxed" 
                    dangerouslySetInnerHTML={{ __html: item.msgHtml }} 
                  />
                  
                  {/* แสดงตั๋วที่ระบบ Generate มาให้จากเลข 2 ตัว และ 3 ตัว */}
                  {item.tickets && item.tickets.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-red-100">
                      <p className="text-xs font-bold text-red-600 mb-3">🎫 เลขท้ายมงคลที่แม่หมอจัดชุดให้สำหรับงวดนี้:</p>
                      <div className="flex flex-wrap gap-3">
                        {item.tickets.map((t, ti) => (
                          <div key={ti} className="bg-red-50 rounded-xl p-3 border border-red-200 flex items-center gap-4">
                            <span className="text-xl font-mono font-black tracking-widest text-red-800">{t}</span>
                            <button onClick={() => addToCart(t, 80, "AI Dream")}
                              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors">
                              <Ic n="cart" s={12} /> ฿80
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
        
        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center flex-shrink-0 text-sm">🔮</div>
            <div className="bg-red-50 border border-red-100 rounded-2xl rounded-tl-none px-4 py-3 max-w-fit flex items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }} />
              <span className="text-xs text-red-800 ml-1 font-bold">แม่หมอกำลังเปิดตำรา...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-red-100 flex gap-3">
        <textarea
          value={dream} onChange={e => setDream(e.target.value)} rows={2} maxLength={200}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && dream.trim() && !isLoading) { e.preventDefault(); generateDream(); } }}
          placeholder="เล่าความฝันของคุณ... เช่น ฝันว่าน้ำท่วมบ้าน"
          disabled={isLoading}
          className="flex-1 px-4 py-3 rounded-xl border border-red-200 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-sm resize-none bg-white text-gray-900 disabled:bg-gray-100 transition-all"
        />
        <button onClick={generateDream} disabled={!dream.trim() || isLoading}
          className="bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 self-end transition-all shadow-sm">
          ✨ ทำนาย
        </button>
      </div>

      {chatHistory.length > 0 && (
        <div className="px-4 pb-4">
          <button onClick={() => setChatHistory([])} disabled={isLoading}
            className="w-full py-2 rounded-xl border border-red-100 hover:bg-red-50 text-red-500 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-colors">
            เริ่มทำนายใหม่
          </button>
        </div>
      )}

      {showUpgrade && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowUpgrade(false)}>
          {/* ... (UI ของกล่อง Upgrade คงเดิม) ... */}
        </div>
      )}
    </section>
  );
}

function ReserveModal({ onClose, boxes, pattern, onConfirm }) {
  const DRAWS = [
    { id: "d1", label: "งวดที่ 1 เมษายน 2026",   date: "Apr 01, 2026", daysLeft: 13 },
    { id: "d2", label: "งวดที่ 16 เมษายน 2026",  date: "Apr 16, 2026", daysLeft: 28 },
    { id: "d3", label: "งวดที่ 1 พฤษภาคม 2026",  date: "May 01, 2026", daysLeft: 43 },
    { id: "d4", label: "งวดที่ 16 พฤษภาคม 2026", date: "May 16, 2026", daysLeft: 58 },
  ];
  const [selectedDraw, setSelectedDraw] = useState(null);
  const [qty, setQty] = useState(1);
  const [autoRenew, setAutoRenew] = useState(false);
  const [step, setStep] = useState(1);
  const [depositMethod, setDepositMethod] = useState("promptpay");
  const filled = boxes.filter(Boolean);
  const wildcardPattern = boxes.map(b => b || "?").join("");
  const lockedCount = filled.length;
  const wildcardCount = 6 - lockedCount;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center"><Ic n="star" s={20} c="text-white" /></div>
            <div>
              <h3 className="font-black text-lg">จองเลข</h3>
              <p className="text-purple-200 text-xs">Reserve Numbers for Upcoming Draw</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center"><Ic n="x" s={16} c="text-white" /></button>
        </div>

        <div className="p-6">
          {/* Pattern preview */}
          <div className="mb-5">
            <p className="text-xs font-black text-neutral-500 uppercase tracking-widest mb-3">รูปแบบเลขที่ต้องการจอง</p>

            {/* Big pattern display */}
            <div className="bg-neutral-900 rounded-2xl px-5 py-4 mb-3 flex items-center justify-center gap-1.5">
              {boxes.map((b, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className={`w-10 h-12 rounded-lg flex items-center justify-center text-2xl font-black font-mono border-2 ${
                    b
                      ? "bg-purple-500 border-purple-400 text-white"
                      : "bg-white/10 border-white/20 text-white/30"
                  }`}>
                    {b || "?"}
                  </div>
                  <span className="text-[8px] font-bold text-white/30">{i + 1}</span>
                </div>
              ))}
            </div>

            {/* Pattern string + legend */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-black font-mono text-neutral-700 tracking-widest">{wildcardPattern}</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-bold">
                <span className="flex items-center gap-1"><span className="w-3 h-3 bg-purple-500 rounded inline-block" /> ล็อค {lockedCount} ตำแหน่ง</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 bg-neutral-200 rounded inline-block" /> สุ่มเลข {wildcardCount} ตำแหน่ง</span>
              </div>
            </div>

            {/* Wildcard explanation */}
            {wildcardCount > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-start gap-2">
                <Ic n="info" s={15} c="text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-black text-blue-800 mb-0.5">การจองแบบสุ่มเลข</p>
                  <p className="text-xs text-blue-600 leading-relaxed">
                    ช่องที่แสดง <span className="font-black">?</span> หมายความว่า "เลขใดก็ได้" — ระบบจะจับคู่กับล็อตเตอรี่จริงที่มีในสต็อกซึ่งตรงกับตำแหน่งที่ล็อคไว้ ({lockedCount > 0 ? `ตำแหน่งที่ ${boxes.map((b,i) => b ? i+1 : null).filter(Boolean).join(", ")}` : "ทุกตำแหน่ง"}) ก่อนวันออกรางวัล 48 ชั่วโมง
                  </p>
                </div>
              </div>
            )}
          </div>

          {step === 1 && (
            <>
              {/* Draw selection */}
              <p className="text-sm font-black text-neutral-800 mb-3">เลือกงวดที่ต้องการจอง</p>
              <div className="space-y-2 mb-5">
                {DRAWS.map(draw => (
                  <button key={draw.id} onClick={() => setSelectedDraw(draw.id)}
                    className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${selectedDraw === draw.id ? "border-purple-500 bg-purple-50" : "border-neutral-200 hover:border-purple-300 hover:bg-purple-50/30"}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedDraw === draw.id ? "border-purple-500 bg-purple-500" : "border-neutral-300"}`}>
                        {selectedDraw === draw.id && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-black text-neutral-800">{draw.label}</p>
                        <p className="text-xs text-neutral-400">{draw.date}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-black px-2 py-1 rounded-lg ${draw.daysLeft <= 14 ? "bg-red-100 text-red-600" : "bg-neutral-100 text-neutral-500"}`}>
                      อีก {draw.daysLeft} วัน
                    </span>
                  </button>
                ))}
              </div>

              {/* Quantity — max 3 */}
              <div className="mb-5">
                <p className="text-sm font-black text-neutral-800 mb-1">จำนวนล็อตเตอรี่ที่ต้องการ</p>
                <p className="text-xs text-neutral-400 mb-3">สูงสุดไม่เกิน 3 ใบต่อการจอง 1 ครั้ง</p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    className="w-11 h-11 bg-neutral-100 hover:bg-neutral-200 disabled:opacity-30 rounded-xl font-black text-xl flex items-center justify-center transition-all">
                    −
                  </button>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3].map(n => (
                      <button key={n} onClick={() => setQty(n)}
                        className={`w-11 h-11 rounded-xl border-2 font-black text-lg transition-all ${qty >= n ? "bg-purple-600 border-purple-600 text-white" : "bg-white border-neutral-200 text-neutral-300"}`}>
                        {n}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setQty(q => Math.min(3, q + 1))}
                    disabled={qty >= 3}
                    className="w-11 h-11 bg-neutral-100 hover:bg-neutral-200 disabled:opacity-30 rounded-xl font-black text-xl flex items-center justify-center transition-all">
                    +
                  </button>
                  <span className="text-sm text-neutral-500 ml-1">× ฿80 = <span className="font-black text-neutral-800">฿{qty * 80}</span></span>
                </div>
              </div>

              {/* Auto renew — inline toggle (not using Toggle component to avoid stale closure) */}
              <div className="mb-5">
                <div className="flex items-center justify-between p-4 bg-purple-50 rounded-xl border border-purple-100">
                  <div>
                    <p className="text-sm font-black text-purple-900">Auto-Renew ทุกงวด</p>
                    <p className="text-xs text-purple-600 mt-0.5">จองอัตโนมัติงวดต่อไปจนกว่าจะยกเลิก</p>
                  </div>
                  <button
                    onClick={() => setAutoRenew(v => !v)}
                    className={`w-12 h-6 rounded-full relative flex items-center transition-colors shrink-0 ml-4 ${autoRenew ? "bg-purple-600" : "bg-neutral-300"}`}>
                    <div className={`w-5 h-5 bg-white rounded-full shadow-sm absolute transition-all duration-200 ${autoRenew ? "left-[26px]" : "left-[2px]"}`} />
                  </button>
                </div>
                {autoRenew && (
                  <p className="text-xs text-purple-600 font-bold mt-2 flex items-center gap-1.5">
                    <Ic n="check" s={12} c="text-purple-500" /> เปิดใช้งาน — จะจองงวดถัดไปอัตโนมัติ
                  </p>
                )}
              </div>

              {/* Validation hints */}
              {(filled.length === 0 || !selectedDraw) && (
                <div className="space-y-2 mb-3">
                  {filled.length === 0 && (
                    <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                      <Ic n="info" s={15} c="text-red-500 shrink-0" />
                      <p className="text-xs text-red-600 font-bold">กรุณากรอกเลขอย่างน้อย 1 ตำแหน่งในช่องค้นหาก่อน</p>
                    </div>
                  )}
                  {!selectedDraw && filled.length > 0 && (
                    <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                      <Ic n="info" s={15} c="text-amber-500 shrink-0" />
                      <p className="text-xs text-amber-700 font-bold">กรุณาเลือกงวดที่ต้องการจอง</p>
                    </div>
                  )}
                </div>
              )}

              <button
                disabled={!selectedDraw || filled.length === 0}
                onClick={() => setStep(2)}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-black text-sm transition-all shadow-lg shadow-purple-200 disabled:shadow-none">
                ดำเนินการต่อ →
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <div className="bg-purple-50 border-2 border-purple-200 rounded-xl p-5 mb-4">
                <p className="text-xs font-black text-purple-600 uppercase tracking-widest mb-3">สรุปการจอง</p>
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-500">รูปแบบเลข</span>
                    <div className="flex items-center gap-1.5">
                      {boxes.map((b, i) => (
                        <span key={i} className={`w-7 h-7 rounded flex items-center justify-center text-sm font-black font-mono ${b ? "bg-purple-600 text-white" : "bg-neutral-200 text-neutral-400"}`}>{b || "?"}</span>
                      ))}
                    </div>
                  </div>
                  {wildcardCount > 0 && (
                    <div className="text-right">
                      <span className="text-[10px] text-purple-500 font-bold">ล็อค {lockedCount} ตำแหน่ง + สุ่มเลข {wildcardCount} ตำแหน่ง</span>
                    </div>
                  )}
                  <div className="border-t border-purple-200 pt-2.5 space-y-2">
                    <div className="flex justify-between"><span className="text-neutral-500">งวด</span><span className="font-black text-right text-xs">{DRAWS.find(d => d.id === selectedDraw)?.label}</span></div>
                    <div className="flex justify-between"><span className="text-neutral-500">จำนวน</span><span className="font-black">{qty} ใบ</span></div>
                    <div className="flex justify-between"><span className="text-neutral-500">Auto-Renew</span><span className={`font-black ${autoRenew ? "text-purple-600" : "text-neutral-400"}`}>{autoRenew ? "✓ เปิด" : "ปิด"}</span></div>
                  </div>
                  {/* Hybrid pricing breakdown */}
                  <div className="border-t-2 border-purple-200 pt-3 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-neutral-500">ราคาเต็มต่อใบ</span>
                      <span className="font-bold text-neutral-600">฿80 × {qty} = ฿{qty * 80}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-amber-600 font-bold flex items-center gap-1"><Ic n="check" s={11} /> มัดจำ 25% (ชำระตอนนี้)</span>
                      <span className="font-black text-amber-600">฿{qty * 20}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-neutral-400 font-bold">ส่วนที่เหลือ 75% (หลัง match)</span>
                      <span className="font-bold text-neutral-400">฿{qty * 60}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-purple-200">
                      <span className="font-black text-purple-900">ชำระตอนนี้</span>
                      <span className="font-black text-xl text-purple-700">฿{qty * 20}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hybrid info box */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4 flex items-start gap-2">
                <Ic n="info" s={15} c="text-blue-500 shrink-0 mt-0.5" />
                <div className="text-xs text-blue-700 leading-relaxed space-y-1">
                  <p className="font-black text-blue-800">ระบบการชำระแบบ Hybrid</p>
                  <p>💳 <span className="font-bold">ชำระมัดจำ ฿{qty * 20}</span> ตอนนี้เพื่อยืนยันการจอง</p>
                  <p>✅ เมื่อระบบ match เลขได้ จะแจ้งให้ชำระส่วนที่เหลือ <span className="font-bold">฿{qty * 60}</span> ภายใน 24 ชม.</p>
                  <p>⚠️ หากไม่ชำระภายในเวลาที่กำหนด ระบบจะยกเลิกและคืนมัดจำอัตโนมัติ</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="flex-1 py-3 border-2 border-neutral-200 hover:border-neutral-300 rounded-xl font-black text-sm text-neutral-600 transition-all">← กลับ</button>
                <button onClick={() => setStep(3)} className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-black text-sm shadow-lg shadow-purple-200 transition-all">
                  ชำระมัดจำ ฿{qty * 20} →
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              {/* Deposit payment header */}
              <div className="bg-gradient-to-br from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-xl p-4 mb-4">
                <p className="text-xs font-black text-amber-700 uppercase tracking-widest mb-2">ชำระมัดจำเพื่อยืนยันการจอง</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-3xl font-black text-amber-600">฿{qty * 20}</p>
                  <p className="text-xs text-neutral-400">(25% จากราคาเต็ม ฿{qty * 80})</p>
                </div>
                <p className="text-xs text-amber-600 mt-1">ชำระส่วนที่เหลือ ฿{qty * 60} หลังจากระบบ match เลขสำเร็จ</p>
              </div>

              {/* Payment method */}
              <p className="text-sm font-black text-neutral-800 mb-3">เลือกช่องทางชำระมัดจำ</p>
              <div className="space-y-2 mb-4">
                {[
                  { id: "promptpay", label: "PromptPay", sub: "QR Code · โอนทันที", emoji: "📱" },
                  { id: "card",      label: "บัตรเครดิต / เดบิต", sub: "Visa, Mastercard", emoji: "💳" },
                  { id: "wallet",    label: "LottoPhy Wallet", sub: "ยอดคงเหลือ ฿1,240", emoji: "👛" },
                ].map(m => (
                  <button key={m.id} onClick={() => setDepositMethod(m.id)}
                    className={`w-full flex items-center gap-4 p-3.5 rounded-xl border-2 transition-all ${depositMethod === m.id ? "border-amber-400 bg-amber-50" : "border-neutral-200 hover:border-amber-300 bg-white"}`}>
                    <span className="text-xl">{m.emoji}</span>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-black text-neutral-800">{m.label}</p>
                      <p className="text-xs text-neutral-400">{m.sub}</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${depositMethod === m.id ? "border-amber-500 bg-amber-500" : "border-neutral-300"}`}>
                      {depositMethod === m.id && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </button>
                ))}
              </div>

              {/* PromptPay QR */}
              {depositMethod === "promptpay" && (
                <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 text-center mb-4">
                  <div className="w-28 h-28 bg-white border-2 border-neutral-200 rounded-xl mx-auto mb-2 flex items-center justify-center overflow-hidden">
                    <div className="grid grid-cols-7 gap-0.5 p-2">
                      {[1,1,1,1,1,1,1,1,0,0,0,0,0,1,1,0,1,1,1,0,1,1,0,1,0,1,0,1,1,0,1,1,1,0,1,1,0,0,0,0,0,1,1,1,1,1,1,1,1].map((v,i)=>(
                        <div key={i} className={`w-3 h-3 rounded-sm ${v ? "bg-neutral-900" : "bg-white"}`}/>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs font-black text-neutral-700">สแกน QR ชำระมัดจำ ฿{qty * 20}</p>
                  <p className="text-[10px] text-neutral-400 mt-0.5">หมดอายุใน 10 นาที</p>
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="flex-1 py-3 border-2 border-neutral-200 hover:border-neutral-300 rounded-xl font-black text-sm text-neutral-600 transition-all">← กลับ</button>
                <button
                  onClick={() => {
                    const draw = DRAWS.find(d => d.id === selectedDraw);
                    onConfirm({
                      pattern: wildcardPattern,
                      draw: draw?.label || "",
                      qty,
                      autoRenew,
                      depositPaid: qty * 20,
                      remainingAmount: qty * 60,
                      lockedPositions: boxes.map((b, i) => b ? i : null).filter(x => x !== null),
                    });
                    onClose();
                  }}
                  className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-white rounded-xl font-black text-sm shadow-lg shadow-amber-200 transition-all flex items-center justify-center gap-2">
                  <Ic n="check" s={16} /> ยืนยันชำระมัดจำ ฿{qty * 20}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── PAGES ──

function PageMarketplace({ addToCart, role, onConfirmReservation }) {
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(0);
  const [boxes, setBoxes] = useState(["", "", "", "", "", ""]);
  const [showFortune, setShowFortune] = useState(false);
  const [showCheck, setShowCheck] = useState(false);
  const [showReserve, setShowReserve] = useState(false);
  const t = useCountdown();
  const PER = 8;
  const src = tab === "hot" ? HOT_LIST : tab === "ai" ? AI_LIST : ALL_TICKETS;
  const filled = boxes.filter(Boolean);
  const filtered = filled.length > 0 ? src.filter(n => boxes.every((b, i) => !b || n[i] === b)) : src;
  const total = Math.max(Math.ceil(filtered.length / PER), 1);
  const current = filtered.slice(page * PER, (page + 1) * PER);

  return (
    <div className="space-y-8">
      {/* Hero Banner — dark horizontal bar */}
      <div className="bg-neutral-900 rounded-2xl px-6 py-4 shadow-xl relative overflow-hidden">
        {/* subtle red glow left */}
        <div className="absolute left-0 inset-y-0 w-32 bg-gradient-to-r from-red-900/40 to-transparent pointer-events-none" />

        <div className="relative flex items-center gap-4 flex-wrap lg:flex-nowrap">

          {/* Trophy + Latest Result */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center">
              <Ic n="trophy" s={20} c="text-red-500" />
            </div>
            <div>
              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Latest Result</p>
              <p className="text-xs text-white/60 font-bold">{LATEST_DRAW.date}</p>
              <div className="flex items-center gap-1 mt-1 flex-wrap">
                <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest mr-1">Next Draw:</span>
                {[`${t.days}d`, `${pad(t.hours)}h`, `${pad(t.minutes)}m`].map((v, i) => (
                  <span key={i} className="bg-white/10 px-1.5 py-0.5 rounded text-white/70 font-mono text-[10px] font-bold">{v}</span>
                ))}
                <span className="bg-red-600 px-1.5 py-0.5 rounded text-white font-mono text-[10px] font-bold">{pad(t.seconds)}s</span>
                <span className="text-white/30 text-[10px] font-bold ml-1">(APRIL 1)</span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="hidden lg:block w-px h-12 bg-white/10 shrink-0 mx-2" />

          {/* 1st Prize */}
          <div className="shrink-0">
            <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">1st Prize</p>
            <p className="text-3xl font-black font-mono tracking-[0.18em] text-white">{LATEST_DRAW.firstPrize.split("").join(" ")}</p>
          </div>

          {/* Divider */}
          <div className="hidden lg:block w-px h-12 bg-white/10 shrink-0 mx-2" />

          {/* 3-Digit Front */}
          <div className="shrink-0">
            <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">3-Digit Front</p>
            <p className="text-2xl font-black font-mono text-white/90">{LATEST_DRAW.threeDigits[0]}, {LATEST_DRAW.threeDigits[1]}</p>
          </div>

          {/* Divider */}
          <div className="hidden lg:block w-px h-12 bg-white/10 shrink-0 mx-2" />

          {/* 3-Digit Last */}
          <div className="shrink-0">
            <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">3-Digit Last</p>
            <p className="text-2xl font-black font-mono text-white/90">{LATEST_DRAW.threeDigits[2]}, {LATEST_DRAW.threeDigits[3]}</p>
          </div>

          {/* Divider */}
          <div className="hidden lg:block w-px h-12 bg-white/10 shrink-0 mx-2" />

          {/* 2-Digit */}
          <div className="shrink-0">
            <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">2-Digit</p>
            <p className="text-3xl font-black font-mono text-red-400 tracking-widest">{LATEST_DRAW.twoDigits}</p>
          </div>

          {/* Push buttons to far right */}
          <div className="lg:ml-auto flex flex-col gap-2 shrink-0">
            <button onClick={() => setShowCheck(true)}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white px-5 py-2 rounded-lg font-black text-xs tracking-widest uppercase transition-all whitespace-nowrap">
              <Ic n="search" s={13} /> Check Prize
            </button>
            <button onClick={() => setShowFortune(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-white px-5 py-2 rounded-lg font-black text-xs tracking-widest uppercase transition-all whitespace-nowrap shadow-md shadow-yellow-200">
              <Ic n="zap" s={13} /> Fortune Wheel
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="flex bg-neutral-100 p-1 rounded-xl">
            {[["all", "All"], ["hot", "🔥 Hot"], ["ai", "🤖 AI"]].map(([v, l]) => (
              <button key={v} onClick={() => { setTab(v); setPage(0); }} className={`px-4 py-2 rounded-lg text-xs font-black transition-all ${tab === v ? "bg-white shadow-sm text-red-600" : "text-neutral-500"}`}>{l}</button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="p-1.5 rounded-lg bg-neutral-50 border border-neutral-200 disabled:opacity-30"><Ic n="chevL" s={16} c="text-neutral-600" /></button>
            <span className="text-sm font-black text-red-500 font-mono">{page + 1}/{total}</span>
            <button onClick={() => setPage(p => Math.min(total - 1, p + 1))} disabled={page >= total - 1} className="p-1.5 rounded-lg bg-neutral-50 border border-neutral-200 disabled:opacity-30"><Ic n="chevR" s={16} c="text-neutral-600" /></button>
          </div>
        </div>
        {/* Digit Search */}
        <div className="mb-6 bg-neutral-50 border-2 border-neutral-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-black text-neutral-800 flex items-center gap-2">
                <Ic n="search" s={16} c="text-red-500" />
                ค้นหาเลขที่ต้องการ
              </p>
              <p className="text-xs text-neutral-500 mt-0.5">กรอกเลขที่ต้องการในช่องที่ 1–6 ได้เลย ไม่ต้องครบทุกช่อง</p>
            </div>
            {filled.length > 0 && (
              <button onClick={() => { setBoxes(["", "", "", "", "", ""]); setPage(0); }}
                className="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-all">
                ล้างทั้งหมด
              </button>
            )}
          </div>

          <div className="flex items-end gap-2">
            {/* Position labels + inputs */}
            {[0,1,2,3,4,5].map(i => (
              <div key={i} className="flex flex-col items-center gap-1.5 flex-1">
                <span className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">ตำแหน่ง {i+1}</span>
                <input
                  id={`dbox-${i}`}
                  className={`w-full h-16 border-2 rounded-xl text-center text-3xl font-black font-mono outline-none transition-all shadow-sm
                    ${boxes[i]
                      ? "bg-red-50 border-red-400 text-red-600 shadow-red-100"
                      : "bg-white border-neutral-300 text-neutral-900 focus:border-red-400 focus:shadow-red-100"
                    }`}
                  maxLength={1} inputMode="numeric" value={boxes[i]} placeholder="?"
                  onChange={e => {
                    const v = e.target.value.replace(/\D/, "").slice(-1);
                    const nb = [...boxes]; nb[i] = v; setBoxes(nb); setPage(0);
                    if (v && i < 5) document.getElementById(`dbox-${i+1}`)?.focus();
                  }}
                  onKeyDown={e => {
                    if (e.key === "Backspace" && !boxes[i] && i > 0) {
                      const nb = [...boxes]; nb[i-1] = ""; setBoxes(nb);
                      document.getElementById(`dbox-${i-1}`)?.focus();
                    }
                  }}
                />
              </div>
            ))}
          </div>

          {/* Result badge + Reserve button */}
          <div className="mt-4 flex items-center gap-3 flex-wrap">
            <div className="flex-1">
              {filled.length > 0 ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-black">
                    <Ic n="search" s={12} /> พบ {filtered.length} เลข
                  </div>
                  <p className="text-xs text-neutral-500">
                    ตำแหน่งที่ {boxes.map((b,i) => b ? i+1 : null).filter(Boolean).join(", ")}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-neutral-400 flex items-center gap-1.5">
                  <Ic n="info" s={13} c="text-neutral-300" />
                  กรอกตัวเลขอย่างน้อย 1 ช่องเพื่อกรอง — แสดงผล {ALL_TICKETS.length} เลขทั้งหมด
                </p>
              )}
            </div>
            {role === "member" && (
              <button
                onClick={() => setShowReserve(true)}
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl font-black text-xs shadow-lg shadow-purple-200 transition-all"
              >
                <Ic n="star" s={14} /> จองเลขนี้
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {current.map(num => {
            let s = 0; for (const c of num) s += parseInt(c); const hot = ((s * 7) % 41) >= 15;
            return (
              <div key={num} className="bg-white border border-neutral-200 hover:border-red-300 hover:shadow-md rounded-lg transition-all relative overflow-hidden group">
                {hot && role === "member" && <div className="absolute top-2 left-2 flex items-center gap-1 bg-gradient-to-r from-orange-500 to-red-500 text-white px-2 py-1 rounded-full z-10"><Ic n="flame" s={10} /><span className="text-[9px] font-black">HOT</span></div>}
                <button onClick={() => addToCart(num, 80, "Individual")} className="absolute top-2 right-2 p-1.5 text-neutral-400 hover:text-red-500 z-10 opacity-0 group-hover:opacity-100 transition-opacity"><Ic n="cart" s={14} /></button>
                <div className="pt-3 pb-2 px-3 text-center border-b border-neutral-100"><p className="text-[9px] font-black text-red-400 uppercase tracking-widest">Thai Lottery</p></div>
                <div className="py-3 px-3"><div className="bg-neutral-50 border border-neutral-200 rounded-md p-2"><p className="text-xl font-mono font-black tracking-widest text-center">{num}</p></div></div>
                <div className="pb-2 px-3"><div className="bg-red-50 border border-red-200 rounded-md py-1.5"><p className="text-xs font-black text-red-500 text-center">฿80</p></div></div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Bundle Sets — แสดงเฉพาะ All และ Hot ── */}
      {tab !== "ai" && (
      <div className="bg-neutral-50 rounded-2xl p-6 border border-neutral-200">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center shadow-lg shadow-red-200">
              <Ic n="pkg" s={20} c="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black text-neutral-900">Bundle Sets</h2>
              <p className="text-xs text-neutral-500">Buy more, save more • Up to 18% discount</p>
            </div>
          </div>
          <div className="bg-green-100 border border-green-200 px-3 py-1.5 rounded-full">
            <p className="text-xs font-black text-green-700">Limited Time Offer</p>
          </div>
        </div>

        {/* Premium Bundle — featured card */}
        <div className="bg-white rounded-2xl border-2 border-purple-400 p-5 mb-5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-50/50 to-pink-50/30 pointer-events-none" />
          <div className="relative">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white text-[10px] font-black px-3 py-1.5 rounded-full">
                  <Ic n="sparkles" s={11} /> MEMBERS EXCLUSIVE
                </span>
                <span className="flex items-center gap-1.5 bg-gradient-to-r from-orange-400 to-red-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full">
                  🔥 HOT NUMBERS
                </span>
              </div>
              <button
                onClick={() => addToCart(PREMIUM_BUNDLE.tickets.join(", "), PREMIUM_BUNDLE.price, "Premium Bundle")}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white px-5 py-2.5 rounded-xl font-black text-sm shadow-lg shadow-purple-200 transition-all shrink-0">
                <Ic n="cart" s={16} /> Add to Cart
              </button>
            </div>
            <div className="flex items-baseline gap-3 mb-1">
              <p className="text-4xl font-black text-purple-600">฿{PREMIUM_BUNDLE.price}</p>
              <p className="text-lg text-neutral-400 line-through">฿{PREMIUM_BUNDLE.orig}</p>
              <span className="bg-green-500 text-white text-xs font-black px-3 py-1 rounded-lg">SAVE {PREMIUM_BUNDLE.save}</span>
            </div>
            <p className="text-sm font-black text-neutral-800 mb-1">{PREMIUM_BUNDLE.label}</p>
            <p className="text-xs text-neutral-500 mb-4">{PREMIUM_BUNDLE.desc}</p>
            <div className="flex flex-wrap gap-2">
              {PREMIUM_BUNDLE.tickets.map((t, i) => (
                <div key={i} className="relative">
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-10">
                    <span className="flex items-center gap-0.5 bg-gradient-to-r from-orange-500 to-red-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full whitespace-nowrap">
                      🔥 HOT
                    </span>
                  </div>
                  <div className="bg-white border-2 border-orange-200 rounded-xl px-4 py-2.5 mt-1">
                    <p className="text-sm font-mono font-black text-neutral-800">{t}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Regular Bundles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BUNDLES.map(b => (
            <div key={b.id} className={`bg-white rounded-2xl border-2 transition-all relative overflow-hidden hover:shadow-lg ${b.best ? "border-red-500" : "border-neutral-200 hover:border-red-300"}`}>
              {b.best && (
                <div className="absolute top-0 right-0 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 text-[10px] font-black rounded-bl-xl flex items-center gap-1">
                  ⭐ BEST
                </div>
              )}
              <div className="p-4">
                {/* Price row */}
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-black text-red-600">฿{b.price}</p>
                    <p className="text-sm text-neutral-400 line-through">฿{b.orig}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="bg-green-500 text-white text-[10px] font-black px-2 py-0.5 rounded-lg">SAVE {b.save}</span>
                    <button
                      onClick={() => addToCart(b.tickets.join(", "), b.price, b.label)}
                      className="w-8 h-8 flex items-center justify-center text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                      <Ic n="cart" s={18} />
                    </button>
                  </div>
                </div>

                {/* Label */}
                <p className="text-sm font-bold text-neutral-700 mb-3">{b.label}</p>

                {/* Tickets */}
                <div className="flex flex-wrap gap-1.5">
                  {b.tickets.slice(0, 3).map((t, i) => (
                    <div key={i} className="bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1">
                      <p className="text-xs font-mono font-black text-neutral-700">{t}</p>
                    </div>
                  ))}
                  {b.tickets.length > 3 && (
                    <div className="bg-red-500 text-white rounded-lg px-2.5 py-1 flex items-center">
                      <p className="text-xs font-black">+{b.tickets.length - 3}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      )}

      {/* AI Dream-to-Number — แสดงเฉพาะ All และ AI */}
      {tab !== "hot" && <AIDreamSection addToCart={addToCart} role={role} />}

      {showFortune && (
        <FortuneModal
          onClose={() => setShowFortune(false)}
          addToCart={addToCart}
          onReserve={(num) => {
            // ใส่เลขที่ได้ลงใน digit boxes แล้วเปิด ReserveModal
            setBoxes(num.split(""));
            setShowFortune(false);
            setShowReserve(true);
          }}
        />
      )}
      {showCheck && <CheckPrizeModal onClose={() => setShowCheck(false)} />}
      {showReserve && <ReserveModal onClose={() => setShowReserve(false)} boxes={boxes} pattern={boxes.map((b,i) => b || "_").join("")} onConfirm={onConfirmReservation} />}
    </div>
  );
}

// ── EXTENDED SOCIAL DATA ──
const SOCIAL_TRENDS_EXTENDED = [
  { id:1, source:"Ai Wat Kham Chanod (Official)",  image:"https://images.unsplash.com/photo-1675964042126-1698680db4fd?w=600", title:"Secret Candle Pattern Revealed",           numbers:["42","428","604"],   likes:"12K",  comments:"4.5K", time:"2h ago",  avatar:"https://images.unsplash.com/photo-1766325205746-c543d544cc08?w=100", network:"Facebook" },
  { id:2, source:"Ai TikTok Lucky Thailand",        image:"https://images.unsplash.com/photo-1716667072631-e6b574ffaf8f?w=600", title:"Smart AI Analysis Live Stream",             numbers:["12","34","56"],     likes:"8.2K", comments:"2.1K", time:"5h ago",  avatar:"https://images.unsplash.com/photo-1736063129345-da4ddf87bb9c?w=100", network:"TikTok" },
  { id:3, source:"Ai Instagram Lottery Gems",       image:"https://images.unsplash.com/photo-1753871485989-03d40b543183?w=600", title:"Golden Aura Prediction",                    numbers:["88","888"],         likes:"5.1K", comments:"1.2K", time:"8h ago",  avatar:"https://images.unsplash.com/photo-1716667072631-e6b574ffaf8f?w=100", network:"Instagram" },
  { id:4, source:"Ai Lottery Master Thailand",      image:"https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600", title:"Digital Fortune Analysis - March Winners", numbers:["095","112","334"],  likes:"15.3K",comments:"5.8K", time:"3h ago",  avatar:"https://images.unsplash.com/photo-1753871485989-03d40b543183?w=100", network:"Facebook" },
  { id:5, source:"Ai Lucky Numbers Daily",          image:"https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=600", title:"Dream Interpretation: Water & Fish",        numbers:["23","456","789"],   likes:"9.7K", comments:"3.2K", time:"6h ago",  avatar:"https://images.unsplash.com/photo-1766325205746-c543d544cc08?w=100", network:"Instagram" },
  { id:6, source:"Ai Thai Lottery Hub",             image:"https://images.unsplash.com/photo-1518770660439-4636190af475?w=600", title:"Neural Network Prediction - High Accuracy", numbers:["67","678","901"],   likes:"18.5K",comments:"7.1K", time:"1h ago",  avatar:"https://images.unsplash.com/photo-1736063129345-da4ddf87bb9c?w=100", network:"Facebook" },
  { id:7, source:"Ai TikTok Lotto Gang",            image:"https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600", title:"Viral Dance Challenge Numbers 🔥",            numbers:["11","22","33"],     likes:"22.1K",comments:"8.9K", time:"4h ago",  avatar:"https://images.unsplash.com/photo-1716667072631-e6b574ffaf8f?w=100", network:"TikTok" },
  { id:8, source:"Ai Instagram Fortune Teller",     image:"https://images.unsplash.com/photo-1552581234-26160f608093?w=600", title:"Moon Phase Lucky Numbers",                   numbers:["44","55","66"],     likes:"11.2K",comments:"4.3K", time:"7h ago",  avatar:"https://images.unsplash.com/photo-1753871485989-03d40b543183?w=100", network:"Instagram" },
  { id:9, source:"Ai Lottery Wisdom",               image:"https://images.unsplash.com/photo-1516062423079-7ca13cdc7f5a?w=600", title:"Temple Blessing Numbers - Exclusive",       numbers:["13","77","99"],     likes:"14.8K",comments:"6.4K", time:"9h ago",  avatar:"https://images.unsplash.com/photo-1766325205746-c543d544cc08?w=100", network:"TikTok" },
];

const CELEBRITY_INSIGHTS = [
  { id:1, name:"Ai Potato",          role:"Thai Rock Legend (Est. 2001)",   numbers:["88","777","99"],  status:"LIVE",    viewers:"38.9K", avatar:"https://images.unsplash.com/photo-1730636107320-bf6c7f9f2769?w=100", borderColor:"#22c55e" },
  { id:2, name:"Ai Kub Kao Kub Pla-Oh", role:"Thai Cooking Creator",        numbers:["22","222"],       status:"LIVE",    viewers:"31.5K", avatar:"https://images.unsplash.com/photo-1673098779245-6e9fd9f7e80b?w=100", borderColor:"#3b82f6" },
  { id:3, name:"Ai Mae Nam Nueng",   role:"Top Prediction Influencer",      numbers:["12","34","56"],   status:"LIVE",    viewers:"45.2K", avatar:"https://images.unsplash.com/photo-1736063129345-da4ddf87bb9c?w=100", borderColor:"#ec4899" },
  { id:4, name:"Ai Khun Mon",        role:"Numerology Master",              numbers:["428","604"],      status:"OFFLINE", viewers:"12.8K", avatar:"https://images.unsplash.com/photo-1753871485989-03d40b543183?w=100", borderColor:"#eab308" },
  { id:5, name:"Ai Arjan Noo",       role:"Traditional Specialist",         numbers:["095","112"],      status:"LIVE",    viewers:"28.1K", avatar:"https://images.unsplash.com/photo-1766325205746-c543d544cc08?w=100", borderColor:"#ef4444" },
];

const TEMPLES = [
  { name:"Wat Kham Chanod",        location:"Udon Thani",            numbers:["428","604","42"],  gradient:"from-red-500 to-red-600",    icon:"🔥" },
  { name:"Wat Chedi (Ai Khai)",    location:"Nakhon Si Thammarat",   numbers:["88","888","08"],   gradient:"from-blue-500 to-blue-600",  icon:"⚡" },
  { name:"Wat Huay Mongkol",       location:"Hua Hin",               numbers:["095","112","95"],  gradient:"from-green-500 to-green-600",icon:"✨" },
  { name:"Wat Bang Phra",          location:"Nakhon Pathom",         numbers:["12","34","56"],    gradient:"from-purple-500 to-purple-600",icon:"🌟" },
];

// Avatar with fallback
function Avatar({ src, alt, className }) {
  const [err, setErr] = useState(false);
  if (err) return <div className={`${className} bg-neutral-200 flex items-center justify-center text-neutral-400 font-bold text-xs`}>{alt?.[0] || "?"}</div>;
  return <img src={src} alt={alt} className={className} onError={() => setErr(true)} />;
}

// Post image with fallback gradient
function PostImage({ src, color, network }) {
  const [err, setErr] = useState(false);
  if (err) return (
    <div className="w-full h-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${color}33, ${color}66)` }}>
      <span className="text-5xl opacity-30">{network === "Facebook" ? "📘" : network === "TikTok" ? "🎵" : "📸"}</span>
    </div>
  );
  return <img src={src} alt="" className="w-full h-full object-cover" onError={() => setErr(true)} />;
}

function PageSocial({ addToCart, cart }) {
  const [tickerIdx, setTickerIdx] = useState(0);
  const [filterNet, setFilterNet] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [addedToCart, setAddedToCart] = useState(null);

  useEffect(() => {
    const id = setInterval(() => setTickerIdx(i => (i + 1) % LIVE_TICKER.length), 4000);
    return () => clearInterval(id);
  }, []);

  const posts = filterNet === "All" ? SOCIAL_TRENDS_EXTENDED : SOCIAL_TRENDS_EXTENDED.filter(p => p.network === filterNet);
  const inCart = num => cart.some(i => i.number === num);

  function handleAdd(num, price) {
    if (!inCart(num)) {
      addToCart(num, price, "Social");
      setAddedToCart(num);
      setTimeout(() => setAddedToCart(null), 2000);
    }
  }

  return (
    <div className="space-y-10 pb-20">

      {/* Live Ticker */}
      <div className="bg-red-600 h-10 flex items-center overflow-hidden rounded-xl shadow-lg shadow-red-200">
        <div className="px-4 bg-red-800 h-full flex items-center font-black text-[10px] text-white tracking-widest uppercase shrink-0">
          <Ic n="zap" s={14} c="mr-2 text-white" /> Live Pulse
        </div>
        <div className="px-6 flex-1 text-white font-bold text-sm truncate italic">
          {LIVE_TICKER[tickerIdx]}
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-serif text-red-700 flex items-center gap-3">
            Social & Celeb Live
            <span className="inline-flex h-3 w-3 rounded-full bg-red-500 animate-ping" />
          </h2>
          <p className="text-neutral-500 mt-1">Real-time hot numbers from celebrities and social feeds.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-neutral-200 rounded-xl text-sm font-bold shadow-sm hover:shadow-md transition-all w-fit">
          <Ic n="video" s={16} c="text-red-500" /> Watch All Live
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

        {/* ── Celebrity Column ── */}
        <div className="lg:col-span-1 space-y-6">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Ic n="crown" s={20} c="text-yellow-500" /> Celebrity Picks
          </h3>

          <div className="space-y-4">
            {CELEBRITY_INSIGHTS.map(celeb => (
              <div key={celeb.id} className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer group">
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative shrink-0">
                    <div className="p-0.5 rounded-full border-2" style={{ borderColor: celeb.borderColor }}>
                      <Avatar src={celeb.avatar} alt={celeb.name} className="w-12 h-12 rounded-full object-cover" />
                    </div>
                    {celeb.status === "LIVE" && (
                      <span className="absolute -bottom-1 -right-1 bg-red-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full ring-2 ring-white">LIVE</span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm leading-none mb-1 group-hover:text-red-600 transition-colors">{celeb.name}</h4>
                    <p className="text-[10px] text-neutral-400 font-medium">{celeb.role}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {celeb.numbers.map((n, i) => (
                    <span key={i} className="px-2.5 py-1 bg-neutral-900 text-white rounded-lg text-xs font-black font-mono">{n}</span>
                  ))}
                </div>
                <div className="flex items-center justify-between text-[10px] font-bold text-neutral-400 pt-3 border-t border-neutral-50">
                  <span className="flex items-center gap-1"><Ic n="eye" s={10} /> {celeb.viewers} watching</span>
                  <Ic n="chevR" s={14} />
                </div>
              </div>
            ))}
          </div>

          {/* Trending Hashtags */}
          <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 rounded-3xl p-6 text-white">
            <div className="flex items-center gap-2 mb-4">
              <Ic n="bar" s={16} c="text-red-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Trending Hashtags</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {["#GLO2026", "#MaeNamNueng", "#LuckyCandle", "#WatChedi"].map(tag => (
                <span key={tag} className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-[10px] font-bold cursor-pointer transition-colors">{tag}</span>
              ))}
            </div>
          </div>
        </div>

        {/* ── Social Feed Column ── */}
        <div className="lg:col-span-3 space-y-8">

          {/* Trending Numbers in Stock */}
          <div className="bg-gradient-to-br from-red-50 to-orange-50 border border-red-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-lg text-neutral-900">🔥 Trending Numbers in Stock</h3>
                <p className="text-[10px] text-neutral-500 mt-0.5">Popular numbers from celebrities & social trends</p>
              </div>
              <div className="flex items-center gap-1 bg-red-600 text-white rounded-lg px-2.5 py-1.5">
                <Ic n="sparkles" s={12} />
                <span className="text-[10px] font-black">{HOT_TRENDING.length} Available</span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {HOT_TRENDING.map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-red-200 bg-white hover:bg-red-50 hover:border-red-300 transition-all group">
                  <div className="bg-gradient-to-br from-red-600 to-red-700 text-white px-3 py-2 rounded-lg font-black text-sm tracking-wider">{item.number}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-[10px] font-bold text-neutral-700 truncate">{item.source}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="flex-1 h-1 bg-neutral-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-red-500 to-orange-500 rounded-full" style={{ width: `${item.matchScore}%` }} />
                      </div>
                      <span className="text-[8px] font-black text-red-600">{item.matchScore}%</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <p className="text-xs font-black text-neutral-900">฿{item.price}</p>
                    <button onClick={() => handleAdd(item.number, item.price)}
                      className={`w-7 h-7 rounded-lg text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity ${inCart(item.number) ? "bg-green-600" : "bg-red-600 hover:bg-red-700"}`}>
                      <Ic n={inCart(item.number) ? "check" : "cart"} s={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => setShowModal(true)}
              className="w-full mt-4 py-2.5 bg-white hover:bg-neutral-50 border border-red-200 rounded-xl text-xs font-bold text-red-600 flex items-center justify-center gap-2 transition-colors">
              View All Trending Numbers <Ic n="chevR" s={14} />
            </button>
          </div>

          {/* Community Pulse header */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center -space-x-2">
                {[["bg-blue-600","📘"],["bg-pink-600","📸"],["bg-black","🎵"]].map(([bg, emoji], i) => (
                  <div key={i} className={`w-8 h-8 rounded-full ${bg} flex items-center justify-center text-xs ring-2 ring-white`} style={{ zIndex: 3 - i }}>{emoji}</div>
                ))}
              </div>
              <h3 className="font-bold text-xl">Community Pulse</h3>
            </div>
            <div className="flex bg-neutral-100 p-1 rounded-xl">
              {["All", "Facebook", "TikTok", "Instagram"].map(f => (
                <button key={f} onClick={() => setFilterNet(f)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${filterNet === f ? "bg-white shadow-sm text-red-600" : "text-neutral-500"}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Post Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {posts.map(post => (
              <div key={post.id} className="bg-white border border-neutral-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
                <div className="relative h-40 overflow-hidden">
                  <PostImage src={post.image} color={post.network === "Facebook" ? "#1d4ed8" : post.network === "TikTok" ? "#111" : "#e1306c"} network={post.network} />
                  <div className="absolute top-3 left-3">
                    <span className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border border-white/20 flex items-center gap-1">
                      {post.network === "Facebook" ? "📘" : post.network === "TikTok" ? "🎵" : "📸"} {post.network}
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3">
                    <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md px-2 py-1 rounded-lg">
                      <Ic n="flame" s={10} c="text-orange-400" />
                      <span className="text-[10px] font-black text-white">TRENDING</span>
                    </div>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 mb-3">
                    <Avatar src={post.avatar} alt={post.source} className="w-6 h-6 rounded-full object-cover" />
                    <span className="text-[10px] font-bold text-neutral-500 truncate">{post.source}</span>
                    <span className="w-1 h-1 rounded-full bg-neutral-300 shrink-0" />
                    <span className="text-[10px] text-neutral-400 shrink-0">{post.time}</span>
                  </div>
                  <h4 className="text-sm font-bold text-neutral-900 mb-4 line-clamp-2 leading-tight">{post.title}</h4>
                  <div className="flex flex-wrap gap-2 mb-4 mt-auto">
                    {post.numbers.map((n, i) => (
                      <span key={i} className="px-3 py-1.5 bg-red-50 text-red-600 rounded-xl text-xs font-black font-mono border border-red-100">{n}</span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-neutral-50">
                    <div className="flex items-center gap-3">
                      <button className="flex items-center gap-1 text-neutral-400 hover:text-red-500 transition-colors">
                        <Ic n="heart" s={14} /><span className="text-[10px] font-bold">{post.likes}</span>
                      </button>
                      <button className="flex items-center gap-1 text-neutral-400 hover:text-neutral-900 transition-colors">
                        <Ic n="msgSq" s={14} /><span className="text-[10px] font-bold">{post.comments}</span>
                      </button>
                    </div>
                    <button className="p-2 text-neutral-400 hover:text-red-600 transition-colors">
                      <Ic n="share" s={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Temple Board Archive */}
          <div className="bg-neutral-50 border border-neutral-100 rounded-3xl p-8">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center shadow-sm">
                <Ic n="star" s={24} />
              </div>
              <div>
                <h4 className="font-bold text-lg">Temple Board Archive</h4>
                <p className="text-xs text-neutral-500 uppercase tracking-widest font-black">Sacred Board Analysis</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {TEMPLES.map((t, i) => (
                <div key={i} className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm hover:shadow-lg transition-all cursor-pointer group">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-10 h-10 bg-gradient-to-br ${t.gradient} rounded-xl flex items-center justify-center text-xl shadow-md`}>{t.icon}</div>
                    <div className="flex-1 min-w-0">
                      <h5 className="font-black text-sm text-neutral-900 leading-tight group-hover:text-red-600 transition-colors">{t.name}</h5>
                      <p className="text-[10px] text-neutral-400 font-bold flex items-center gap-1 mt-0.5">
                        <Ic n="map" s={10} /> {t.location}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {t.numbers.map((n, j) => (
                      <span key={j} className="px-2.5 py-1 bg-neutral-900 text-white rounded-md text-xs font-black font-mono">{n}</span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-neutral-100">
                    <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider">View Board</span>
                    <Ic n="exLink" s={12} c="text-neutral-400 group-hover:text-red-600 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* View All Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="bg-gradient-to-br from-red-600 to-red-700 p-6 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white">🔥 All Trending Numbers</h3>
                <p className="text-red-100 text-sm mt-1">Popular numbers from celebrities & social trends</p>
              </div>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors">
                <Ic n="x" s={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(80vh-180px)]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {HOT_TRENDING.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 rounded-2xl border border-red-200 bg-gradient-to-br from-red-50 to-orange-50">
                    <div className="bg-gradient-to-br from-red-600 to-red-700 text-white px-4 py-3 rounded-xl font-black text-base tracking-wider shadow-md">{item.number}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-neutral-700 mb-1.5">{item.source}</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-red-500 to-orange-500 rounded-full" style={{ width: `${item.matchScore}%` }} />
                        </div>
                        <span className="text-[9px] font-black text-red-600">{item.matchScore}%</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <p className="text-sm font-black text-neutral-900">฿{item.price}</p>
                      <button onClick={() => handleAdd(item.number, item.price)}
                        className={`px-3 py-2 rounded-lg text-white flex items-center gap-1.5 text-xs font-bold transition-all ${inCart(item.number) ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}`}>
                        <Ic n={inCart(item.number) ? "check" : "cart"} s={14} />
                        {inCart(item.number) ? "Added" : "Add"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-neutral-50 border-t border-neutral-200 p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center font-black">{cart.length}</div>
                <div>
                  <p className="text-xs font-bold text-neutral-500">Items in Cart</p>
                  <p className="text-sm font-black text-neutral-900">Total: ฿{cart.reduce((s, i) => s + i.price, 0)}</p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} className="px-5 py-2.5 bg-neutral-200 hover:bg-neutral-300 rounded-xl text-sm font-bold text-neutral-700 transition-colors">
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Added to cart toast */}
      {addedToCart && (
        <div className="fixed bottom-8 right-8 bg-green-600 text-white px-6 py-3 rounded-full shadow-lg z-50 flex items-center gap-2">
          <Ic n="check" s={18} />
          <span className="font-bold">Added {addedToCart} to cart!</span>
        </div>
      )}
    </div>
  );
}

function PageAutoPlay() {
  const [favs, setFavs] = useState(FAVORITES);
  function toggle(id) { setFavs(p => p.map(f => f.id === id ? { ...f, autoPlay: !f.autoPlay } : f)); }
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h2 className="text-3xl font-serif text-red-700">My Favorite Numbers</h2><p className="text-neutral-500 mt-1">Manage saved Thai GLO sets and auto-buy settings.</p></div>
        <button className="bg-neutral-900 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2"><Ic n="heart" s={18} /> Save New Set</button>
      </div>
      <div className="grid grid-cols-1 gap-5">
        {favs.map(set => (
          <div key={set.id} className="bg-white border border-neutral-200 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center gap-6 shadow-sm hover:border-red-200 transition-all">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-red-50 text-red-600 rounded-lg"><Ic n="heart" s={20} /></div>
                <div><h3 className="text-lg font-bold">{set.name}</h3><span className="text-[10px] font-black uppercase text-neutral-400 tracking-widest">{set.type}</span></div>
                {set.autoPlay && <span className="text-[10px] bg-red-50 text-red-600 px-2 py-1 rounded-full font-bold uppercase flex items-center gap-1"><Ic n="zap" s={10} /> Auto</span>}
              </div>
              <div className="flex flex-wrap gap-3">
                {set.numbers.map((n, i) => (
                  <div key={i} className={`flex items-center justify-center font-mono font-black border shadow-sm ${set.type === "6-digit" ? "px-5 py-3 text-2xl text-red-600 bg-red-50/30 border-red-100 rounded-xl" : set.type === "3-digit" ? "w-14 h-14 text-lg text-neutral-800 bg-neutral-50 border-neutral-200 rounded-xl" : "w-11 h-11 text-base text-neutral-700 bg-neutral-50 border-neutral-200 rounded-full"}`}>{n}</div>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-6 border-t md:border-t-0 md:border-l border-neutral-100 pt-4 md:pt-0 md:pl-6 w-full md:w-auto">
              <div><p className="text-[10px] text-neutral-400 font-bold uppercase mb-1">Next Draw</p><p className="text-sm font-bold text-red-600">{set.nextDraw}</p></div>
              <div className="ml-auto md:ml-0"><p className="text-[10px] text-neutral-400 font-bold uppercase mb-2">Auto-Play</p><Toggle on={set.autoPlay} onChange={() => toggle(set.id)} /></div>
              <button className="p-2 text-neutral-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"><Ic n="trash" s={18} /></button>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-red-50 border border-red-100 rounded-2xl p-6 flex gap-4">
        <div className="p-3 bg-white text-red-600 rounded-xl h-fit shadow-sm border border-red-100"><Ic n="shield" s={24} /></div>
        <div><h4 className="font-bold text-red-900 mb-1">Secure Auto-Play</h4><p className="text-sm text-red-800/70 leading-relaxed">Your numbers are automatically entered into Thai GLO draws on the 1st and 16th. Funds reserved 48 hours prior.</p></div>
      </div>
    </div>
  );
}

function PageHistory() {
  const [selected, setSelected] = useState(0);

  // ── Filter state ──
  const [filterYear,  setFilterYear]  = useState("all");
  const [filterMonth, setFilterMonth] = useState("all");
  const [filterDraw,  setFilterDraw]  = useState("all"); // "all" | "1" | "16"

  // Derive available years & months from data
  const allYears  = [...new Set(HISTORICAL_DRAWS.map(d => d.date.split(", ")[1]))].sort((a,b) => b-a);
  const MONTH_MAP = { Jan:"มกราคม", Feb:"กุมภาพันธ์", Mar:"มีนาคม", Apr:"เมษายน",
                      May:"พฤษภาคม", Jun:"มิถุนายน", Jul:"กรกฎาคม", Aug:"สิงหาคม",
                      Sep:"กันยายน", Oct:"ตุลาคม", Nov:"พฤศจิกายน", Dec:"ธันวาคม" };
  const allMonths = [...new Set(HISTORICAL_DRAWS.map(d => d.date.split(" ")[0]))];

  // Apply filters
  const filtered = HISTORICAL_DRAWS.filter(d => {
    const [mon, dayStr, yr] = d.date.replace(",","").split(" ");
    const day = parseInt(dayStr);
    if (filterYear  !== "all" && yr  !== filterYear)  return false;
    if (filterMonth !== "all" && mon !== filterMonth)  return false;
    if (filterDraw  !== "all" && day.toString() !== filterDraw) return false;
    return true;
  });

  const hasFilter = filterYear !== "all" || filterMonth !== "all" || filterDraw !== "all";

  function resetFilters() {
    setFilterYear("all"); setFilterMonth("all"); setFilterDraw("all");
  }

  return (
    <div className="space-y-8">

      {/* ── Recent Draws ── */}
      <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
        {/* Quick-select tabs */}
        <div className="px-5 pt-4 pb-3 border-b border-neutral-100 flex items-center gap-2 overflow-x-auto">
          <div className="flex items-center gap-2 mr-3 shrink-0">
            <Ic n="trophy" s={16} c="text-red-600" />
            <p className="text-[10px] font-black uppercase tracking-wider text-neutral-500 whitespace-nowrap">Recent Draws</p>
          </div>
          {HISTORICAL_DRAWS.slice(0, 5).map((draw, i) => (
            <button key={i} onClick={() => setSelected(i)}
              className={`px-3 py-2 rounded-xl transition-all shrink-0 text-left ${selected === i ? "bg-red-600 text-white shadow-lg shadow-red-100" : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700"}`}>
              <p className="text-[9px] font-bold uppercase opacity-70">{draw.drawId}</p>
              <p className="text-xs font-black font-mono">{draw.firstPrize}</p>
            </button>
          ))}
        </div>

        {/* Result detail — same layout as Marketplace hero, white theme */}
        {(() => {
          const draw = HISTORICAL_DRAWS[selected];
          return (
            <div className="px-6 py-5 flex items-center gap-4 flex-wrap lg:flex-nowrap">
              {/* Calendar + draw info */}
              <div className="flex items-center gap-4 shrink-0">
                <div className="w-10 h-10 bg-red-50 border border-red-100 rounded-xl flex items-center justify-center">
                  <Ic n="calendar" s={20} c="text-red-600" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">ผลรางวัลประจำงวด</p>
                  <p className="text-sm font-black text-neutral-800">{draw.date}</p>
                  <p className="text-[10px] text-neutral-400 font-bold">{draw.drawId} · {draw.prizePool}</p>
                </div>
              </div>

              <div className="hidden lg:block w-px h-12 bg-neutral-200 shrink-0 mx-2" />

              {/* 1st Prize */}
              <div className="shrink-0">
                <p className="text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-1">1st Prize</p>
                <p className="text-3xl font-black font-mono tracking-[0.15em] text-red-600">
                  {draw.firstPrize.split("").join(" ")}
                </p>
              </div>

              <div className="hidden lg:block w-px h-12 bg-neutral-200 shrink-0 mx-2" />

              {/* 3-Digit Front */}
              <div className="shrink-0">
                <p className="text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-1.5">3-Digit Front</p>
                <div className="flex gap-2">
                  {draw.threeDigits.slice(0, 2).map((n, i) => (
                    <span key={i} className="bg-neutral-100 border border-neutral-200 px-3 py-1.5 rounded-lg font-mono font-black text-lg text-neutral-800">{n}</span>
                  ))}
                </div>
              </div>

              <div className="hidden lg:block w-px h-12 bg-neutral-200 shrink-0 mx-2" />

              {/* 3-Digit Last */}
              <div className="shrink-0">
                <p className="text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-1.5">3-Digit Last</p>
                <div className="flex gap-2">
                  {draw.threeDigits.slice(2, 4).map((n, i) => (
                    <span key={i} className="bg-neutral-100 border border-neutral-200 px-3 py-1.5 rounded-lg font-mono font-black text-lg text-neutral-800">{n}</span>
                  ))}
                </div>
              </div>

              <div className="hidden lg:block w-px h-12 bg-neutral-200 shrink-0 mx-2" />

              {/* 2-Digit */}
              <div className="shrink-0">
                <p className="text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-1">2-Digit</p>
                <div className="w-14 h-14 rounded-full bg-red-600 text-white flex items-center justify-center font-black font-mono text-2xl shadow-lg shadow-red-100">
                  {draw.twoDigits}
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Header + Filter */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-3xl font-serif text-red-700">Thai Government Lottery</h2>
            <p className="text-neutral-500 mt-1">Official results archive — ออกรางวัลทุกวันที่ 1 และ 16 ของเดือน</p>
          </div>
          {hasFilter && (
            <button onClick={resetFilters}
              className="flex items-center gap-2 text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-xl transition-all w-fit">
              <Ic n="x" s={13} /> ล้าง filter ทั้งหมด
            </button>
          )}
        </div>

        {/* Filter row */}
        <div className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Ic n="filter" s={16} c="text-neutral-500" />
            <p className="text-xs font-black text-neutral-600 uppercase tracking-widest">กรองผลการออกรางวัล</p>
          </div>
          <div className="flex flex-wrap gap-3 items-end">

            {/* ปี */}
            <div className="flex flex-col gap-1">
              <p className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">ปี</p>
              <select
                value={filterYear}
                onChange={e => setFilterYear(e.target.value)}
                className={`px-3 py-2 rounded-xl text-sm font-bold border-2 outline-none transition-all cursor-pointer ${filterYear !== "all" ? "border-red-400 bg-red-50 text-red-700" : "border-neutral-200 bg-white text-neutral-700"}`}>
                <option value="all">ทุกปี</option>
                {allYears.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>

            {/* เดือน */}
            <div className="flex flex-col gap-1">
              <p className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">เดือน</p>
              <select
                value={filterMonth}
                onChange={e => setFilterMonth(e.target.value)}
                className={`px-3 py-2 rounded-xl text-sm font-bold border-2 outline-none transition-all cursor-pointer ${filterMonth !== "all" ? "border-red-400 bg-red-50 text-red-700" : "border-neutral-200 bg-white text-neutral-700"}`}>
                <option value="all">ทุกเดือน</option>
                {allMonths.map(m => <option key={m} value={m}>{MONTH_MAP[m] || m}</option>)}
              </select>
            </div>

            {/* งวด */}
            <div className="flex flex-col gap-1">
              <p className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">งวด</p>
              <select
                value={filterDraw}
                onChange={e => setFilterDraw(e.target.value)}
                className={`px-3 py-2 rounded-xl text-sm font-bold border-2 outline-none transition-all cursor-pointer ${filterDraw !== "all" ? "border-red-400 bg-red-50 text-red-700" : "border-neutral-200 bg-white text-neutral-700"}`}>
                <option value="all">ทั้ง 2 งวด</option>
                <option value="1">งวดที่ 1 (วันที่ 1)</option>
                <option value="16">งวดที่ 2 (วันที่ 16)</option>
              </select>
            </div>

            {/* Reset */}
            {hasFilter && (
              <button onClick={resetFilters}
                className="flex items-center gap-1.5 text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-xl border-2 border-red-200 transition-all">
                <Ic n="x" s={13} /> ล้าง
              </button>
            )}
          </div>

          {/* Result count */}
          {hasFilter && (
            <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center gap-2">
              <span className="text-[10px] font-black text-red-600 bg-red-50 px-2 py-1 rounded-lg">
                พบ {filtered.length} งวด
              </span>
              <span className="text-[10px] text-neutral-400">
                {filterYear !== "all" && `ปี ${filterYear} `}
                {filterMonth !== "all" && `· ${MONTH_MAP[filterMonth] || filterMonth} `}
                {filterDraw !== "all" && `· งวดวันที่ ${filterDraw}`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Draw cards */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-neutral-200">
          <Ic n="search" s={40} c="text-neutral-200 mx-auto mb-4" />
          <p className="font-bold text-neutral-500">ไม่พบผลการออกรางวัลที่ตรงกับ filter ที่เลือก</p>
          <button onClick={resetFilters} className="mt-3 text-sm font-bold text-red-500 hover:text-red-700">ล้าง filter</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {filtered.map((draw, idx) => (
            <div key={draw.id || idx} className="bg-white border border-neutral-200 rounded-2xl p-6 hover:shadow-lg transition-all border-l-4 border-l-red-600">
              <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                <div className="flex items-center gap-4 lg:min-w-[160px]">
                  <div className="p-3 bg-red-50 text-red-600 rounded-xl"><Ic n="calendar" s={20} /></div>
                  <div>
                    <span className="text-xs text-neutral-400 block font-bold uppercase tracking-wider">{draw.drawId}</span>
                    <span className="text-sm font-bold">{draw.date}</span>
                  </div>
                </div>
                <div className="flex-1 grid grid-cols-3 gap-6">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-2 block">1st Prize</span>
                    <div className="text-2xl font-mono font-black text-red-600">{draw.firstPrize}</div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-2 block">2 Digit</span>
                    <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-lg">{draw.twoDigits}</div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-2 block">3 Digit</span>
                    <div className="flex gap-1.5 flex-wrap">
                      {draw.threeDigits.map((n, i) => (
                        <div key={i} className="px-2 py-1 bg-neutral-100 border border-neutral-200 rounded-lg text-xs font-bold">{n}</div>
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <span className="text-xs text-neutral-400 block mb-1">Top Prize</span>
                  <span className="text-base font-bold">{draw.prizePool}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── INSIGHTS DATA ──
const WIN_HISTORY_DATA = [
  { month: "Jan", wins: 20 }, { month: "Feb", wins: 45 }, { month: "Mar", wins: 30 },
  { month: "Apr", wins: 85 }, { month: "May", wins: 40 }, { month: "Jun", wins: 60 },
];
const NUMBER_FREQUENCY = [
  { num: "12", count: 18 }, { num: "33", count: 14 }, { num: "05", count: 12 },
  { num: "41", count: 11 }, { num: "24", count: 9  }, { num: "09", count: 7  },
];
const SPENDING_TRENDS = [
  { month: "Jan", spent: 2400, won: 1800 }, { month: "Feb", spent: 3200, won: 4500 },
  { month: "Mar", spent: 2800, won: 3000 }, { month: "Apr", spent: 3600, won: 8500 },
  { month: "May", spent: 2600, won: 4000 }, { month: "Jun", spent: 3400, won: 6000 },
];
const PURCHASE_BREAKDOWN = [
  { name: "Hot Numbers",   value: 960,  percentage: 32 },
  { name: "Statistical",   value: 720,  percentage: 24 },
  { name: "AI Smart Pick", value: 840,  percentage: 28 },
  { name: "Dream Numbers", value: 480,  percentage: 16 },
];
const PIE_COLORS = ["#ef4444", "#f97316", "#f59e0b", "#ec4899"];
const DIGIT_ANALYSIS = [
  { digit: "0", frequency: 12, wins: 3 }, { digit: "1", frequency: 18, wins: 5 },
  { digit: "2", frequency: 24, wins: 8 }, { digit: "3", frequency: 15, wins: 4 },
  { digit: "4", frequency: 14, wins: 3 }, { digit: "5", frequency: 20, wins: 6 },
  { digit: "6", frequency: 11, wins: 2 }, { digit: "7", frequency: 16, wins: 4 },
  { digit: "8", frequency: 19, wins: 5 }, { digit: "9", frequency: 13, wins: 3 },
];
const PATTERN_DATA = [
  { category: "Hot Numbers", score: 85 }, { category: "Statistical", score: 72 },
  { category: "AI Smart",    score: 90 }, { category: "Dream Numbers", score: 45 },
  { category: "Random Pick", score: 35 },
];
const RECENT_ACTIVITIES = [
  { date: "Mar 16, 2026", type: "win",      title: "Won 2-Digit Prize",          amount: "฿2,000",  numbers: "23, 45, 67" },
  { date: "Mar 15, 2026", type: "purchase", title: "Purchased AI Smart Pick",    amount: "฿240",    numbers: "123456, 789012" },
  { date: "Mar 10, 2026", type: "win",      title: "Won 3-Digit Back Prize",     amount: "฿4,000",  numbers: "456" },
  { date: "Mar 8, 2026",  type: "purchase", title: "Reserved Hot Numbers",       amount: "฿320",    numbers: "112233, 445566" },
];
const WIN_PROJECTION = [
  { draw: "Feb 1",  actual: 2000, projected: null, lower: null,  upper: null  },
  { draw: "Feb 16", actual: 0,    projected: null, lower: null,  upper: null  },
  { draw: "Mar 1",  actual: 4000, projected: null, lower: null,  upper: null  },
  { draw: "Mar 16", actual: 2000, projected: null, lower: null,  upper: null  },
  { draw: "Apr 1",  actual: null, projected: 3500, lower: 1500,  upper: 6000  },
  { draw: "Apr 16", actual: null, projected: 4200, lower: 2000,  upper: 7500  },
  { draw: "May 1",  actual: null, projected: 3800, lower: 1800,  upper: 6500  },
  { draw: "May 16", actual: null, projected: 5000, lower: 2500,  upper: 8500  },
];
const WATERFALL_DATA = [
  { name: "Start Balance",    value: 0,      displayValue: 5000,  color: "#3b82f6", isTotal: true  },
  { name: "Ticket Purchases", value: -18000, displayValue: 18000, color: "#ef4444", isTotal: false },
  { name: "1st Prize Wins",   value: 20000,  displayValue: 20000, color: "#10b981", isTotal: false },
  { name: "2-Digit Wins",     value: 12000,  displayValue: 12000, color: "#10b981", isTotal: false },
  { name: "3-Digit Wins",     value: 10500,  displayValue: 10500, color: "#10b981", isTotal: false },
  { name: "Platform Fees",    value: -5000,  displayValue: 5000,  color: "#f97316", isTotal: false },
  { name: "Net Profit",       value: 0,      displayValue: 24500, color: "#10b981", isTotal: true  },
];
const INSIGHTS_CAT_PERF = [
  { type: "Hot Numbers",      buys: 42, wins: 8,  rate: "19%", prize: "฿12,400" },
  { type: "Statistical Picks",buys: 35, wins: 6,  rate: "17%", prize: "฿9,200"  },
  { type: "AI Smart Pick",    buys: 48, wins: 12, rate: "25%", prize: "฿18,600" },
  { type: "Dream Numbers",    buys: 22, wins: 2,  rate: "9%",  prize: "฿2,300"  },
];

import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";

function FavoriteNumbersSection({ favs, setFavs, toggleFavAutoPlay }) {
  const [activeType, setActiveType] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newNumbers, setNewNumbers] = useState("");
  const [newType, setNewType] = useState("6-digit");
  const [newAutoPlay, setNewAutoPlay] = useState(false);
  const [editTarget, setEditTarget] = useState(null);

  const TYPES = [
    { id: "all",     label: "ทั้งหมด" },
    { id: "6-digit", label: "6 หลัก"  },
    { id: "3-digit", label: "3 หลัก"  },
    { id: "2-digit", label: "2 หลัก"  },
  ];

  const filtered = activeType === "all" ? favs : favs.filter(f => f.type === activeType);

  function remove(id) {
    setFavs(p => p.filter(f => f.id !== id));
  }
  function addNew() {
    if (!newNumbers.trim()) return;
    const nums = newNumbers.split(",").map(n => n.trim()).filter(Boolean);
    const newId = Date.now();
    const newFav = {
      id: newId, name: newName || "ชุดเลขใหม่",
      numbers: nums, type: newType,
      autoPlay: newAutoPlay, lastBought: "—", nextDraw: "Apr 1, 2026",
    };
    setFavs(p => [...p, newFav]);
    if (newAutoPlay) {
      toggleFavAutoPlay(newId, newFav);
    }
    setNewName(""); setNewNumbers(""); setNewType("6-digit"); setNewAutoPlay(false); setShowAdd(false);
  }
  function saveEdit() {
    if (!editTarget) return;
    const nums = editTarget.numbers.split(",").map(n => n.trim()).filter(Boolean);
    const oldFav = favs.find(f => f.id === editTarget.id);
    const wasAutoPlay = oldFav?.autoPlay || false;
    const nowAutoPlay = editTarget.autoPlay;
    const updatedFav = { ...oldFav, name: editTarget.name, numbers: nums, type: editTarget.type, autoPlay: nowAutoPlay };
    setFavs(p => p.map(f => f.id === editTarget.id ? updatedFav : f));
    if (wasAutoPlay !== nowAutoPlay) {
      toggleFavAutoPlay(editTarget.id, nowAutoPlay ? updatedFav : null);
    }
    setEditTarget(null);
  }
  function openEdit(set) {
    setEditTarget({ id: set.id, name: set.name, numbers: set.numbers.join(", "), type: set.type, autoPlay: set.autoPlay });
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="p-5 border-b border-neutral-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-base flex items-center gap-2">
              <Ic n="heart" s={18} c="text-red-500" /> เลขโปรด
            </h3>
            <p className="text-[10px] text-neutral-400 mt-0.5">ชุดเลขที่บันทึกไว้ และตั้งค่า Auto-Play</p>
          </div>
          <button onClick={() => setShowAdd(v => !v)}
            className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-xl text-xs font-black transition-all">
            <Ic n="plus" s={14} /> บันทึกชุดใหม่
          </button>
        </div>

        {/* Type filter tabs */}
        <div className="flex bg-neutral-100 p-1 rounded-xl w-fit gap-0.5">
          {TYPES.map(t => (
            <button key={t.id} onClick={() => setActiveType(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${activeType === t.id ? "bg-white shadow-sm text-red-600" : "text-neutral-500 hover:text-neutral-700"}`}>
              {t.label}
              {t.id !== "all" && (
                <span className={`ml-1.5 text-[9px] px-1.5 py-0.5 rounded-full ${activeType === t.id ? "bg-red-100 text-red-600" : "bg-neutral-200 text-neutral-500"}`}>
                  {favs.filter(f => f.type === t.id).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="px-5 py-4 bg-red-50 border-b border-red-100">
          <p className="text-xs font-black text-red-700 mb-3 uppercase tracking-widest">บันทึกชุดเลขใหม่</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
            <div>
              <p className="text-[10px] font-bold text-neutral-500 mb-1">ชื่อชุดเลข</p>
              <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="เช่น เลขงวดนี้" className="w-full px-3 py-2 border-2 border-neutral-200 focus:border-red-400 rounded-lg text-sm outline-none" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-neutral-500 mb-1">เลข (คั่นด้วย ,)</p>
              <input value={newNumbers} onChange={e => setNewNumbers(e.target.value)} placeholder="เช่น 12,34 หรือ 428604" className="w-full px-3 py-2 border-2 border-neutral-200 focus:border-red-400 rounded-lg text-sm font-mono outline-none" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-neutral-500 mb-1">ประเภท</p>
              <div className="flex gap-1">
                {["6-digit","3-digit","2-digit"].map(t => (
                  <button key={t} onClick={() => setNewType(t)}
                    className={`flex-1 py-2 rounded-lg text-[10px] font-black border transition-all ${newType === t ? "bg-red-600 border-red-600 text-white" : "bg-white border-neutral-200 text-neutral-600"}`}>
                    {t.replace("-digit","")}d
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 mb-3">
            <div className={`flex items-center justify-between flex-1 p-3 rounded-xl border-2 transition-all ${newAutoPlay ? "bg-red-50 border-red-200" : "bg-white border-neutral-200"}`}>
              <div>
                <p className="text-xs font-black text-neutral-800">Auto-Play</p>
                <p className="text-[10px] text-neutral-500">ซื้ออัตโนมัติทุกงวด</p>
              </div>
              <button
                onClick={() => setNewAutoPlay(v => !v)}
                className={`w-12 h-6 rounded-full relative flex items-center transition-colors shrink-0 ml-3 ${newAutoPlay ? "bg-red-600" : "bg-neutral-300"}`}>
                <div className={`w-5 h-5 bg-white rounded-full shadow-sm absolute transition-all duration-200 pointer-events-none ${newAutoPlay ? "left-[26px]" : "left-[2px]"}`} />
              </button>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={addNew} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-black transition-all">บันทึก</button>
            <button onClick={() => { setShowAdd(false); setNewAutoPlay(false); }} className="px-4 py-2 bg-white border border-neutral-200 text-neutral-600 rounded-lg text-xs font-bold transition-all">ยกเลิก</button>
          </div>
        </div>
      )}

      {/* List */}
      <div className="divide-y divide-neutral-100">
        {filtered.length === 0 && (
          <div className="text-center py-10 text-neutral-400">
            <Ic n="heart" s={32} c="text-neutral-200 mx-auto mb-3" />
            <p className="font-bold text-sm">ยังไม่มีชุดเลขประเภทนี้</p>
          </div>
        )}
        {filtered.map(set => (
          <div key={set.id} className="px-5 py-4 flex items-center gap-4 hover:bg-neutral-50 transition-colors group">
            {/* Numbers display */}
            <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
              {set.numbers.map((n, i) => (
                <span key={i} className={`font-mono font-black border ${
                  set.type === "6-digit"
                    ? "px-3 py-1.5 text-base text-red-600 bg-red-50 border-red-100 rounded-lg tracking-widest"
                    : set.type === "3-digit"
                    ? "w-12 h-12 flex items-center justify-center text-sm text-neutral-800 bg-neutral-100 border-neutral-200 rounded-lg"
                    : "w-10 h-10 flex items-center justify-center text-sm text-neutral-700 bg-neutral-100 border-neutral-200 rounded-full"
                }`}>{n}</span>
              ))}
              <div className="ml-1 flex flex-col justify-center min-w-0">
                <p className="text-xs font-bold text-neutral-800 truncate">{set.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
                    set.type === "6-digit" ? "bg-red-100 text-red-600" :
                    set.type === "3-digit" ? "bg-blue-100 text-blue-600" : "bg-amber-100 text-amber-600"
                  }`}>{set.type}</span>
                  <span className="text-[10px] text-neutral-400">งวด {set.nextDraw}</span>
                </div>
              </div>
            </div>

            {/* Auto-play + actions */}
            <div className="flex items-center gap-4 shrink-0">
              <div className="text-center hidden sm:block">
                <p className="text-[9px] text-neutral-400 font-bold uppercase mb-1.5">Auto-Play</p>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleFavAutoPlay(set.id); }}
                  className={`w-12 h-6 rounded-full relative flex items-center transition-colors ${set.autoPlay ? "bg-red-600" : "bg-neutral-200"}`}>
                  <div
                    className={`w-5 h-5 bg-white rounded-full shadow-sm absolute transition-all pointer-events-none ${set.autoPlay ? "left-[26px]" : "left-[2px]"}`}
                  />
                </button>
              </div>
              {set.autoPlay && (
                <span className="hidden sm:flex items-center gap-1 text-[9px] bg-red-50 text-red-600 px-2 py-1 rounded-full font-bold uppercase">
                  <Ic n="zap" s={9} /> Active
                </span>
              )}
              <button
                onClick={() => openEdit(set)}
                className="p-2 text-neutral-300 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                <Ic n="pencil" s={16} />
              </button>
              <button onClick={() => remove(set.id)}
                className="p-2 text-neutral-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                <Ic n="trash" s={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Footer info */}
      <div className="px-5 py-3 bg-neutral-50 border-t border-neutral-100 flex items-center gap-2">
        <Ic n="shield" s={14} c="text-neutral-400" />
        <p className="text-[10px] text-neutral-500">ชุดที่เปิด Auto-Play จะถูกซื้ออัตโนมัติก่อนวันออกรางวัล 48 ชั่วโมง</p>
      </div>

      {/* Edit Modal */}
      {editTarget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setEditTarget(null)}>
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                  <Ic n="pencil" s={18} c="text-white" />
                </div>
                <h3 className="font-black text-white">แก้ไขชุดเลข</h3>
              </div>
              <button onClick={() => setEditTarget(null)} className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center">
                <Ic n="x" s={16} c="text-white" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {/* ชื่อชุดเลข */}
              <div>
                <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">ชื่อชุดเลข</p>
                <input
                  value={editTarget.name}
                  onChange={e => setEditTarget(t => ({ ...t, name: e.target.value }))}
                  className="w-full px-4 py-2.5 border-2 border-neutral-200 focus:border-blue-400 rounded-xl text-sm font-bold outline-none transition-all"
                />
              </div>
              {/* ตัวเลข */}
              <div>
                <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">ตัวเลข (คั่นด้วย ,)</p>
                <input
                  value={editTarget.numbers}
                  onChange={e => setEditTarget(t => ({ ...t, numbers: e.target.value }))}
                  className="w-full px-4 py-2.5 border-2 border-neutral-200 focus:border-blue-400 rounded-xl text-sm font-mono font-bold outline-none transition-all"
                  placeholder="เช่น 12, 34 หรือ 428604"
                />
              </div>
              {/* ประเภท */}
              <div>
                <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">ประเภท</p>
                <div className="flex gap-2">
                  {["6-digit", "3-digit", "2-digit"].map(t => (
                    <button key={t}
                      onClick={() => setEditTarget(et => ({ ...et, type: t }))}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-black border-2 transition-all ${editTarget.type === t ? "bg-blue-600 border-blue-600 text-white" : "bg-white border-neutral-200 text-neutral-600 hover:border-blue-300"}`}>
                      {t.replace("-digit", "")} หลัก
                    </button>
                  ))}
                </div>
              </div>
              {/* Auto-Play */}
              <div className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${editTarget.autoPlay ? "bg-red-50 border-red-200" : "bg-neutral-50 border-neutral-200"}`}>
                <div>
                  <p className="text-sm font-black text-neutral-800">Auto-Play</p>
                  <p className="text-xs text-neutral-500 mt-0.5">ซื้ออัตโนมัติก่อนวันออกรางวัล 48 ชั่วโมง</p>
                </div>
                <button
                  onClick={() => setEditTarget(et => ({ ...et, autoPlay: !et.autoPlay }))}
                  className={`w-12 h-6 rounded-full relative flex items-center transition-colors shrink-0 ml-4 ${editTarget.autoPlay ? "bg-red-600" : "bg-neutral-300"}`}>
                  <div className={`w-5 h-5 bg-white rounded-full shadow-sm absolute transition-all duration-200 pointer-events-none ${editTarget.autoPlay ? "left-[26px]" : "left-[2px]"}`} />
                </button>
              </div>
              {/* Preview */}
              <div className="bg-neutral-50 rounded-xl p-3 border border-neutral-100">
                <p className="text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-2">ตัวอย่าง</p>
                <div className="flex flex-wrap gap-1.5">
                  {editTarget.numbers.split(",").map(n => n.trim()).filter(Boolean).map((n, i) => (
                    <span key={i} className={`font-mono font-black border ${
                      editTarget.type === "6-digit" ? "px-3 py-1.5 text-sm text-blue-600 bg-blue-50 border-blue-100 rounded-lg tracking-widest" :
                      editTarget.type === "3-digit" ? "w-12 h-10 flex items-center justify-center text-sm bg-neutral-100 border-neutral-200 rounded-lg" :
                      "w-10 h-10 flex items-center justify-center text-sm bg-neutral-100 border-neutral-200 rounded-full"
                    }`}>{n}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-5 pb-5 flex gap-3">
              <button onClick={() => setEditTarget(null)} className="flex-1 py-2.5 border-2 border-neutral-200 hover:border-neutral-300 rounded-xl font-bold text-sm text-neutral-600 transition-all">ยกเลิก</button>
              <button onClick={saveEdit} className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-sm shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2">
                <Ic n="check" s={16} /> บันทึกการแก้ไข
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PageInsights({ favs, setFavs, toggleFavAutoPlay }) {
  const [timeFilter, setTimeFilter] = useState("6months");
  const stats = timeFilter === "lifetime"
    ? { totalTickets: 342, totalSpent: 42000, totalWins: 98500, roi: "+134%", memberSince: "January 2024" }
    : { totalTickets: 147, totalSpent: 18000, totalWins: 42500, roi: "+136%", memberSince: "January 2025" };

  return (
    <div className="space-y-4">

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-serif text-red-700">Personal Insights</h2>
          <p className="text-neutral-500 text-sm mt-0.5">Comprehensive analytics of your lottery journey</p>
        </div>
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-neutral-200 shadow-sm">
          {["6months", "lifetime"].map(f => (
            <button key={f} onClick={() => setTimeFilter(f)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${timeFilter === f ? "bg-red-600 text-white shadow-md shadow-red-200" : "text-neutral-400 hover:text-neutral-600"}`}>
              {f === "6months" ? "6 Months" : "Lifetime"}
            </button>
          ))}
        </div>
      </div>

      {/* ── Member Profile Banner ── */}
      <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-xl p-4 text-white shadow-lg">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-red-200 text-[10px] font-bold uppercase tracking-widest mb-0.5">Member Since</p>
            <h3 className="text-lg font-black">{stats.memberSince}</h3>
          </div>
          <div className="bg-white/20 rounded-lg px-2.5 py-1 flex items-center gap-1.5">
            <Ic n="star" s={14} c="text-yellow-300" />
            <span className="font-black text-xs">Gold Tier</span>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {[
            { icon: "pkg",      label: "Total Tickets", val: stats.totalTickets },
            { icon: "dollar",   label: "Total Spent",   val: "฿" + stats.totalSpent.toLocaleString() },
            { icon: "trophy",   label: "Total Wins",    val: "฿" + stats.totalWins.toLocaleString() },
            { icon: "trending", label: "ROI",           val: stats.roi, green: true },
          ].map(c => (
            <div key={c.label} className="bg-white/10 rounded-lg p-2.5">
              <div className="flex items-center gap-1 mb-0.5">
                <Ic n={c.icon} s={12} c="text-red-200" />
                <p className="text-[9px] font-bold text-red-200 uppercase">{c.label}</p>
              </div>
              <p className={`text-lg font-black ${c.green ? "text-green-300" : ""}`}>{c.val}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Favorite Numbers ── */}
      <FavoriteNumbersSection favs={favs} setFavs={setFavs} toggleFavAutoPlay={toggleFavAutoPlay} />

      {/* ── Spending vs Winnings (Line Chart) ── */}
      <div className="bg-white border border-neutral-200 rounded-lg p-3 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-sm">Spending vs Winnings</h3>
            <p className="text-[9px] text-neutral-400 mt-0.5">Monthly investment and returns comparison</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500" /><span className="text-[9px] font-bold text-neutral-500">Winnings</span></div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-neutral-300" /><span className="text-[9px] font-bold text-neutral-500">Spending</span></div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={SPENDING_TRENDS} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#666", fontWeight: 600 }} dy={5} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#999" }} />
            <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)", fontSize: "11px" }} />
            <Line type="monotone" dataKey="spent" stroke="#d4d4d4" strokeWidth={2} dot={{ fill: "#d4d4d4", r: 3 }} />
            <Line type="monotone" dataKey="won"   stroke="#ef4444" strokeWidth={2} dot={{ fill: "#ef4444", r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ── Win Projection ── */}
      <div className="bg-white border border-neutral-200 rounded-lg p-3 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-sm">Win Projection Analysis</h3>
            <p className="text-[9px] text-neutral-400 mt-0.5">AI-powered prediction of potential wins</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-600" /><span className="text-[9px] font-bold text-neutral-500">Actual</span></div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-purple-500" /><span className="text-[9px] font-bold text-neutral-500">Projected</span></div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={WIN_PROJECTION} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorActual"    x1="0" y1="0" x2="0" y2="1"><stop offset="5%"  stopColor="#16a34a" stopOpacity={0.3} /><stop offset="95%" stopColor="#16a34a" stopOpacity={0} /></linearGradient>
              <linearGradient id="colorProjected" x1="0" y1="0" x2="0" y2="1"><stop offset="5%"  stopColor="#a855f7" stopOpacity={0.3} /><stop offset="95%" stopColor="#a855f7" stopOpacity={0} /></linearGradient>
              <linearGradient id="colorRange"     x1="0" y1="0" x2="0" y2="1"><stop offset="5%"  stopColor="#c084fc" stopOpacity={0.2} /><stop offset="95%" stopColor="#c084fc" stopOpacity={0.05} /></linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey="draw" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#666", fontWeight: 600 }} dy={5} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "#999" }} />
            <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)", fontSize: "11px" }} />
            <Area type="monotone" dataKey="upper"     stroke="none"    fill="url(#colorRange)"     fillOpacity={1} />
            <Area type="monotone" dataKey="lower"     stroke="none"    fill="#fff"                 fillOpacity={1} />
            <Area type="monotone" dataKey="actual"    stroke="#16a34a" strokeWidth={2} fill="url(#colorActual)"    dot={{ fill: "#16a34a", r: 3, strokeWidth: 0 }} activeDot={{ r: 5 }} />
            <Area type="monotone" dataKey="projected" stroke="#a855f7" strokeWidth={2} strokeDasharray="4 4" fill="url(#colorProjected)" dot={{ fill: "#a855f7", r: 3, strokeWidth: 0 }} activeDot={{ r: 5 }} />
          </AreaChart>
        </ResponsiveContainer>
        <div className="mt-3 bg-purple-50 border border-purple-100 rounded-lg p-2.5 flex items-start gap-2">
          <Ic n="search" s={14} c="text-purple-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-[9px] font-bold text-purple-900 mb-0.5">💡 AI Prediction Insight</p>
            <p className="text-[10px] text-purple-700 leading-snug">AI predicts <span className="font-black">avg ฿4,125/draw</span>. Statistical + AI Smart Pick strategies increase win probability.</p>
          </div>
        </div>
      </div>

      {/* ── Financial Waterfall ── */}
      <div className="bg-white border border-neutral-200 rounded-lg p-3 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-sm">Financial Bridge Analysis</h3>
            <p className="text-[9px] text-neutral-400 mt-0.5">Step-by-step ROI breakdown</p>
          </div>
          <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg px-2.5 py-1">
            <p className="text-[10px] font-black text-green-700">Net: ฿24,500</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={WATERFALL_DATA} margin={{ top: 15, right: 10, left: 0, bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 8, fill: "#666" }} angle={-12} textAnchor="end" height={60} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "#999" }} />
            <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)", fontSize: "11px" }} />
            <Bar dataKey="start"        stackId="a" fill="transparent" />
            <Bar dataKey="displayValue" stackId="a" radius={[3, 3, 0, 0]}>
              {WATERFALL_DATA.map((entry, i) => <Cell key={i} fill={entry.color} opacity={entry.isTotal ? 0.9 : 0.8} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2">
          {[
            { color: "bg-blue-500",  bg: "bg-blue-50  border-blue-100",  label: "Start",    val: "฿5k",  valColor: "text-neutral-900" },
            { color: "bg-red-500",   bg: "bg-red-50   border-red-100",   label: "Expenses", val: "-฿23k", valColor: "text-red-600" },
            { color: "bg-green-500", bg: "bg-green-50 border-green-100", label: "Winnings", val: "+฿42.5k",valColor: "text-green-600" },
            { color: "bg-green-500", bg: "bg-green-50 border-green-100", label: "Net",      val: "฿24.5k", valColor: "text-green-700", icon: "trophy" },
          ].map((c, i) => (
            <div key={i} className={`flex items-center gap-1.5 border rounded-lg p-1.5 ${c.bg}`}>
              {c.icon ? <Ic n={c.icon} s={10} c="text-green-600" /> : <div className={`w-2.5 h-2.5 rounded ${c.color}`} />}
              <div>
                <p className="text-[8px] text-neutral-500 uppercase font-bold">{c.label}</p>
                <p className={`text-[10px] font-black ${c.valColor}`}>{c.val}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Ticket Category Matrix ── */}
      <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
          <h3 className="font-bold text-lg">Ticket Category Matrix</h3>
          <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full uppercase tracking-wider">Historical Efficiency</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50/50">
                {["Category Type","Total Buys","Wins","Win Rate","Total Returns"].map((h, i) => (
                  <th key={h} className={`px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400 ${i===1||i===2||i===3?"text-center":i===4?"text-right":""}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {INSIGHTS_CAT_PERF.map((row, i) => (
                <tr key={i} className="hover:bg-red-50/20 transition-colors">
                  <td className="px-6 py-4"><span className="text-sm font-bold text-neutral-800">{row.type}</span></td>
                  <td className="px-6 py-4 text-center text-sm font-medium text-neutral-500">{row.buys}</td>
                  <td className="px-6 py-4 text-center"><span className={`text-sm font-bold ${row.wins > 0 ? "text-green-600" : "text-neutral-400"}`}>{row.wins}</span></td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-16 h-1.5 bg-neutral-100 rounded-full overflow-hidden"><div className="h-full bg-red-500 rounded-full" style={{ width: row.rate }} /></div>
                      <span className="text-[10px] font-black text-neutral-600 w-8">{row.rate}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right"><span className="text-sm font-black text-neutral-900">{row.prize}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Pie + Radar ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pie — Purchase Distribution */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm">
          <div className="mb-5">
            <h3 className="font-bold text-base">Purchase Distribution</h3>
            <p className="text-[10px] text-neutral-400 mt-0.5">Spending by selection strategy</p>
          </div>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width={220} height={220}>
              <PieChart>
                <Pie data={PURCHASE_BREAKDOWN} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                  {PURCHASE_BREAKDOWN.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)", fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {PURCHASE_BREAKDOWN.map((item, i) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[i] }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-neutral-700 truncate">{item.name}</p>
                  <p className="text-[10px] text-neutral-400">฿{item.value} ({item.percentage}%)</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Radar — Strategy Preference */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm">
          <div className="mb-5">
            <h3 className="font-bold text-base">Strategy Preference</h3>
            <p className="text-[10px] text-neutral-400 mt-0.5">Your ticket selection patterns</p>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={PATTERN_DATA}>
              <PolarGrid stroke="#e5e5e5" />
              <PolarAngleAxis dataKey="category" tick={{ fontSize: 10, fill: "#666" }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9 }} />
              <Radar name="Preference" dataKey="score" stroke="#ef4444" fill="#ef4444" fillOpacity={0.5} strokeWidth={2} />
              <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)", fontSize: "12px" }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Lucky Digit Heatmap + Favorite Numbers ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Digit Heatmap */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm">
          <div className="mb-4">
            <h3 className="font-bold text-base">Lucky Digit Analysis</h3>
            <p className="text-[10px] text-neutral-400 mt-0.5">Win frequency by individual digit (0-9)</p>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {DIGIT_ANALYSIS.map(item => {
              const rate = item.wins / item.frequency;
              const intensity = Math.min(rate * 200, 100);
              return (
                <div key={item.digit}
                  className="aspect-square rounded-lg flex flex-col items-center justify-center border-2 transition-all hover:scale-105 cursor-pointer"
                  style={{ backgroundColor: `rgba(239,68,68,${intensity/100})`, borderColor: intensity > 30 ? "#ef4444" : "#e5e5e5" }}>
                  <p className="text-xl font-black" style={{ color: intensity > 50 ? "#fff" : "#000" }}>{item.digit}</p>
                  <p className="text-[10px] font-bold mt-0.5" style={{ color: intensity > 50 ? "#fecaca" : "#737373" }}>{item.wins}/{item.frequency}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-4 bg-red-50 border border-red-100 rounded-lg p-3">
            <p className="text-[10px] font-bold text-red-900 mb-0.5">🔥 Hot Digits</p>
            <p className="text-xs text-red-700">Digits <span className="font-black">2, 5, 8</span> appear most frequently in your wins</p>
          </div>
        </div>

        {/* Most Purchased Numbers */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm">
          <div className="mb-5">
            <h3 className="font-bold text-base">Most Purchased Numbers</h3>
            <p className="text-[10px] text-neutral-400 mt-0.5">Your go-to number combinations</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={NUMBER_FREQUENCY} layout="vertical" margin={{ left: 10, right: 10, bottom: 0, top: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
              <XAxis type="number" hide />
              <YAxis dataKey="num" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 13, fontWeight: "bold", fill: "#333" }} />
              <Tooltip cursor={{ fill: "#fef2f2" }} contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)", fontSize: "12px" }} />
              <Bar dataKey="count" fill="#ef4444" radius={[0, 6, 6, 0]} barSize={20}>
                {NUMBER_FREQUENCY.map((_, i) => <Cell key={i} fill="#ef4444" fillOpacity={1 - i * 0.12} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Recent Activity ── */}
      <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="font-bold text-base">Recent Activity</h3>
          <p className="text-[10px] text-neutral-400 mt-0.5">Your latest purchases and wins</p>
        </div>
        <div className="space-y-3">
          {RECENT_ACTIVITIES.map((a, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-neutral-100 hover:bg-neutral-50 transition-colors">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${a.type === "win" ? "bg-green-100" : "bg-blue-100"}`}>
                <Ic n={a.type === "win" ? "trophy" : "cart"} s={18} c={a.type === "win" ? "text-green-600" : "text-blue-600"} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-bold text-xs text-neutral-900">{a.title}</p>
                  <span className={`text-[10px] font-black ${a.type === "win" ? "text-green-600" : "text-blue-600"}`}>{a.amount}</span>
                </div>
                <p className="text-[10px] text-neutral-500">Numbers: {a.numbers}</p>
              </div>
              <p className="text-[10px] font-medium text-neutral-400">{a.date}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── AI Recommendation ── */}
      <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-6 text-white flex items-start gap-5 shadow-xl shadow-red-100">
        <div className="bg-white/20 p-3 rounded-xl shrink-0"><Ic n="sparkles" s={20} c="text-white" /></div>
        <div>
          <h4 className="font-black text-red-200 mb-1.5 uppercase tracking-widest text-[10px]">AI Recommendation</h4>
          <h5 className="text-lg font-bold mb-1.5">Optimal Budget Allocation</h5>
          <p className="text-xs text-red-100/80 leading-relaxed">
            Based on your winning patterns, consider allocating <span className="font-bold text-white">40% AI Smart Pick</span> and <span className="font-bold text-white">30% Statistical</span> for the next draw to maximize ROI potential.
          </p>
        </div>
      </div>

    </div>
  );
}

// ── DETAILED INVENTORY DATA ──
const DETAILED_INVENTORY = [
  { id:1,  number:"428604", stock:15, sold:89, velocity:"fast",   price:80, daysInStock:2,  trend:"+45%", profit:7120 },
  { id:2,  number:"112233", stock:8,  sold:76, velocity:"fast",   price:80, daysInStock:3,  trend:"+38%", profit:6080 },
  { id:3,  number:"159231", stock:12, sold:65, velocity:"fast",   price:80, daysInStock:4,  trend:"+32%", profit:5200 },
  { id:4,  number:"923456", stock:10, sold:58, velocity:"fast",   price:80, daysInStock:3,  trend:"+29%", profit:4640 },
  { id:5,  number:"445566", stock:18, sold:52, velocity:"medium", price:80, daysInStock:5,  trend:"+15%", profit:4160 },
  { id:6,  number:"778899", stock:25, sold:34, velocity:"medium", price:80, daysInStock:8,  trend:"+8%",  profit:2720 },
  { id:7,  number:"223344", stock:30, sold:28, velocity:"medium", price:80, daysInStock:10, trend:"+5%",  profit:2240 },
  { id:8,  number:"667788", stock:32, sold:22, velocity:"medium", price:80, daysInStock:12, trend:"+3%",  profit:1760 },
  { id:9,  number:"998877", stock:45, sold:8,  velocity:"slow",   price:80, daysInStock:18, trend:"-2%",  profit:640  },
  { id:10, number:"556677", stock:52, sold:5,  velocity:"slow",   price:80, daysInStock:22, trend:"-5%",  profit:400  },
  { id:11, number:"334455", stock:48, sold:3,  velocity:"slow",   price:80, daysInStock:25, trend:"-8%",  profit:240  },
  { id:12, number:"887766", stock:60, sold:2,  velocity:"slow",   price:80, daysInStock:28, trend:"-12%", profit:160  },
];

const BUNDLE_SUGGESTIONS = [
  { id:1, name:"Balanced Mix Bundle",    tickets:["428604","778899","998877"],                    composition:{fast:1,medium:1,slow:1}, reasoning:"1 Fast + 1 Medium + 1 Slow — Balanced value for all customer types",            recommendedPrice:216, normalPrice:240, discount:10, expectedSales:"High",   confidence:92 },
  { id:2, name:"Premium Fast Bundle",    tickets:["428604","112233","778899","223344"],            composition:{fast:2,medium:2,slow:0}, reasoning:"2 Fast + 2 Medium — High-demand bundle for premium customers",                    recommendedPrice:304, normalPrice:320, discount:5,  expectedSales:"High",   confidence:95 },
  { id:3, name:"Value Clearance Bundle", tickets:["923456","445566","667788","998877","556677"],   composition:{fast:1,medium:2,slow:2}, reasoning:"1 Fast + 2 Medium + 2 Slow — Clear slow inventory with attractive pricing",       recommendedPrice:300, normalPrice:400, discount:25, expectedSales:"Medium", confidence:78 },
  { id:4, name:"Mega Value Pack",        tickets:["159231","778899","223344","334455","887766","556677"], composition:{fast:1,medium:2,slow:3}, reasoning:"1 Fast + 2 Medium + 3 Slow — Best value with high discount to move inventory", recommendedPrice:360, normalPrice:480, discount:25, expectedSales:"Medium", confidence:72 },
];

const AI_INSIGHTS = [
  { icon:"trending", title:"High Demand Alert",   message:"Numbers ending in '04' are trending 45% higher this week. Number 428604 is your top seller.", type:"success" },
  { icon:"pkg",      title:"Low Stock Warning",    message:"Number 112233 has only 8 tickets left and selling fast. Restock recommended before next draw.", type:"warning" },
  { icon:"users",    title:"Customer Behavior",    message:"4 slow-moving numbers detected. AI suggests bundling them at 25% discount to clear inventory.", type:"info" },
];

const SUGGESTED_QUESTIONS = [
  "Which numbers are selling fastest today?",
  "What's my best-selling ticket category?",
  "Show me inventory that needs restocking",
  "How should I bundle slow-moving tickets?",
];

function PageInventory() {
  const [searchTerm, setSearchTerm]           = useState("");
  const [velocityFilter, setVelocityFilter]   = useState("all");
  const [viewMode, setViewMode]               = useState("chart");
  const [showAddModal, setShowAddModal]       = useState(false);
  const [sellerBundles, setSellerBundles]     = useState([]);
  const [showAI, setShowAI]                   = useState(true);
  const [messages, setMessages]               = useState([
    { role:"assistant", content:"Hello! I'm your LottoPhy AI Sales Assistant. I can help you optimize inventory, understand customer patterns, and create smart bundles. How can I help you today?" }
  ]);
  const [chatInput, setChatInput]             = useState("");
  const [newTicket, setNewTicket]             = useState({ number:"", quantity:"", price:"80" });

  const fastMovers   = DETAILED_INVENTORY.filter(i => i.velocity === "fast");
  const slowMovers   = DETAILED_INVENTORY.filter(i => i.velocity === "slow");
  const totalSold    = DETAILED_INVENTORY.reduce((s, i) => s + i.sold, 0);
  const totalProfit  = DETAILED_INVENTORY.reduce((s, i) => s + i.profit, 0);
  const lowStockCount = DETAILED_INVENTORY.filter(i => i.stock < 10).length;
  const maxVal       = Math.max(...DETAILED_INVENTORY.map(i => Math.max(i.stock, i.sold)));

  const filteredInventory = DETAILED_INVENTORY.filter(i =>
    i.number.includes(searchTerm) && (velocityFilter === "all" || i.velocity === velocityFilter)
  );

  function sendMessage() {
    if (!chatInput.trim()) return;
    setMessages(m => [...m,
      { role:"user", content: chatInput },
      { role:"assistant", content:`Based on your inventory data, here's what I found regarding "${chatInput}": [AI analysis shows you have ${fastMovers.length} fast-movers, ${DETAILED_INVENTORY.filter(i=>i.velocity==="medium").length} medium-movers, and ${slowMovers.length} slow-movers. Your top seller is 428604 with 89 sales.]` }
    ]);
    setChatInput("");
  }

  function handleAddBundle(bundle) {
    const availableUntil = new Date(Date.now() + 14*24*60*60*1000).toISOString();
    setSellerBundles(prev => [...prev, {
      id: Date.now(), name: bundle.name, tickets: bundle.tickets,
      composition: bundle.composition, price: bundle.recommendedPrice,
      originalPrice: bundle.normalPrice, discount: bundle.discount,
      availableUntil, createdAt: new Date().toISOString(),
    }]);
  }

  function handleAddNewTicket() {
    if (!newTicket.number || newTicket.number.length !== 6) { alert("Please enter a valid 6-digit lottery number"); return; }
    if (!newTicket.quantity || parseInt(newTicket.quantity) <= 0) { alert("Please enter a valid quantity"); return; }
    alert(`Successfully added ${newTicket.quantity} tickets of number ${newTicket.number} to inventory!`);
    setNewTicket({ number:"", quantity:"", price:"80" });
    setShowAddModal(false);
  }

  const insightStyle = {
    success: "bg-green-50 border-green-200 text-green-700",
    warning: "bg-amber-50 border-amber-200 text-amber-700",
    info:    "bg-blue-50 border-blue-200 text-blue-700",
  };

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-neutral-900">Inventory Analytics</h2>
          <p className="text-neutral-500 mt-1">Track performance, identify trends, and optimize your sales</p>
        </div>
        <button onClick={() => setShowAddModal(true)}
          className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-lg shadow-purple-200 flex items-center gap-2 w-fit font-black text-sm transition-all">
          <Ic n="plus" s={18} /> Add New Stock
        </button>
      </div>

      {/* AI Insights — 3 cards in a row: High Demand, Low Stock, Behavior */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {AI_INSIGHTS.map((ins, i) => (
          <div key={i} className={`border-2 rounded-xl p-4 ${insightStyle[ins.type]}`}>
            <div className="flex items-start gap-3 mb-2">
              <Ic n={ins.icon} s={20} />
              <h4 className="text-sm font-black">{ins.title}</h4>
            </div>
            <p className="text-xs opacity-80 leading-relaxed">{ins.message}</p>
          </div>
        ))}
      </div>

      {/* Inventory Chart / Table */}
      <div className="bg-white rounded-2xl border-2 border-neutral-200 p-6">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h3 className="text-xl font-black text-neutral-900 flex items-center gap-2">
              <Ic n="bar" s={20} c="text-purple-600" /> Inventory Levels by Number
            </h3>
            <p className="text-xs text-neutral-500 mt-1">Visual comparison of stock levels and sales performance</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {viewMode === "chart" && (
              <>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-blue-500 rounded" /><span className="text-xs font-bold text-neutral-600">Stock</span></div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-green-500 rounded" /><span className="text-xs font-bold text-neutral-600">Sold</span></div>
              </>
            )}
            {viewMode === "table" && (
              <>
                <div className="flex items-center gap-2 bg-neutral-100 p-1 rounded-lg">
                  {["all","fast","medium","slow"].map(v => (
                    <button key={v} onClick={() => setVelocityFilter(v)}
                      className={`px-3 py-1.5 rounded-md text-xs font-black transition-all ${velocityFilter === v
                        ? v === "fast" ? "bg-white text-green-600 shadow-sm" : v === "medium" ? "bg-white text-blue-600 shadow-sm" : v === "slow" ? "bg-white text-red-600 shadow-sm" : "bg-white text-purple-600 shadow-sm"
                        : "text-neutral-500"}`}>
                      {v.charAt(0).toUpperCase() + v.slice(1)}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Ic n="search" s={16} c="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input type="text" placeholder="Search number..." value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="pl-9 pr-4 py-2 border-2 border-neutral-200 rounded-lg text-sm font-mono w-40 focus:outline-none focus:border-purple-600" />
                </div>
              </>
            )}
            <button onClick={() => setViewMode(v => v === "chart" ? "table" : "chart")}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-black flex items-center gap-2 transition-all">
              {viewMode === "chart" ? <><Ic n="filter" s={14} /> Table View</> : <><Ic n="bar" s={14} /> Chart View</>}
            </button>
          </div>
        </div>

        {viewMode === "chart" ? (
          <div className="space-y-3">
            {DETAILED_INVENTORY.map(item => {
              const stockW = (item.stock / maxVal) * 100;
              const soldW  = (item.sold  / maxVal) * 100;
              return (
                <div key={item.id} className="flex items-center gap-3">
                  <span className="text-xs font-mono font-black text-neutral-900 w-16 shrink-0">{item.number}</span>
                  <div className="flex-1 flex items-center gap-2">
                    <div className="flex-1 bg-neutral-100 rounded-full h-6 overflow-hidden">
                      <div className={`h-full rounded-full flex items-center justify-end pr-2 transition-all ${item.velocity === "fast" ? "bg-blue-400" : item.velocity === "medium" ? "bg-blue-300" : "bg-blue-200"}`}
                        style={{ width: `${stockW}%` }}>
                        <span className="text-[10px] font-black text-white">{item.stock}</span>
                      </div>
                    </div>
                    <div className="flex-1 bg-neutral-100 rounded-full h-6 overflow-hidden">
                      <div className={`h-full rounded-full flex items-center justify-end pr-2 transition-all ${item.velocity === "fast" ? "bg-green-500" : item.velocity === "medium" ? "bg-green-400" : "bg-green-300"}`}
                        style={{ width: `${soldW}%` }}>
                        <span className="text-[10px] font-black text-white">{item.sold}</span>
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs font-black w-12 text-right shrink-0 ${item.trend.startsWith("+") ? "text-green-600" : "text-red-600"}`}>{item.trend}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-neutral-200">
                  {["Number","Stock","Sold","Velocity","Days","Trend","Profit"].map((h, i) => (
                    <th key={h} className={`py-3 px-4 text-[10px] font-black uppercase tracking-widest text-neutral-500 ${i === 0 ? "text-left" : i === 6 ? "text-right" : "text-center"}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredInventory.map(item => (
                  <tr key={item.id} className="border-b border-neutral-100 hover:bg-purple-50/30 transition-colors">
                    <td className="py-3 px-4"><span className="text-sm font-mono font-black text-neutral-900">{item.number}</span></td>
                    <td className="py-3 px-4 text-center"><span className={`text-sm font-black ${item.stock < 10 ? "text-red-600" : "text-neutral-900"}`}>{item.stock}</span></td>
                    <td className="py-3 px-4 text-center"><span className="text-sm font-black text-neutral-900">{item.sold}</span></td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-xs font-black px-2 py-1 rounded-full ${item.velocity === "fast" ? "bg-green-100 text-green-700" : item.velocity === "medium" ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700"}`}>
                        {item.velocity.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center"><span className="text-sm font-bold text-neutral-600">{item.daysInStock}d</span></td>
                    <td className="py-3 px-4 text-center"><span className={`text-xs font-black ${item.trend.startsWith("+") ? "text-green-600" : "text-red-600"}`}>{item.trend}</span></td>
                    <td className="py-3 px-4 text-right"><span className="text-sm font-black text-purple-600">฿{item.profit.toLocaleString()}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Fast vs Slow */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 rounded-xl"><Ic n="trending" s={24} c="text-white" /></div>
              <div><h3 className="text-xl font-black">Fast Movers</h3><p className="text-xs text-white/70">High velocity sales</p></div>
            </div>
            <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-black">{fastMovers.length} Numbers</div>
          </div>
          <div className="space-y-2 mb-4">
            {fastMovers.map(item => (
              <div key={item.id} className="bg-white/10 rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-black text-sm">{item.number}</span>
                  <span className="text-xs font-bold opacity-80">{item.sold} sold</span>
                </div>
                <div className="text-right"><p className="text-xs font-black text-green-200">{item.trend}</p><p className="text-[10px] text-white/70">{item.stock} left</p></div>
              </div>
            ))}
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <p className="text-xs font-black mb-1">💡 Strategy</p>
            <p className="text-xs text-white/80 leading-relaxed">Keep these numbers well-stocked. Consider creating premium bundles with these hot sellers.</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl p-6 text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 rounded-xl"><Ic n="trending" s={24} c="text-white" /></div>
              <div><h3 className="text-xl font-black">Slow Movers</h3><p className="text-xs text-white/70">Need attention</p></div>
            </div>
            <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-black">{slowMovers.length} Numbers</div>
          </div>
          <div className="space-y-2 mb-4">
            {slowMovers.map(item => (
              <div key={item.id} className="bg-white/10 rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-black text-sm">{item.number}</span>
                  <span className="text-xs font-bold opacity-80">{item.daysInStock}d in stock</span>
                </div>
                <div className="text-right"><p className="text-xs font-black text-red-200">{item.trend}</p><p className="text-[10px] text-white/70">{item.stock} stuck</p></div>
              </div>
            ))}
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <p className="text-xs font-black mb-1">💡 Strategy</p>
            <p className="text-xs text-white/80 leading-relaxed">Bundle with fast movers at 20-25% discount to clear inventory before next draw.</p>
          </div>
        </div>
      </div>

      {/* Add New Ticket Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAddModal(false)}>
          <div className="bg-white rounded-2xl border-2 border-purple-200 shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <div><h3 className="text-2xl font-black text-neutral-900">Add New Lottery</h3><p className="text-xs text-neutral-500 mt-1">Add lottery tickets to your inventory</p></div>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"><Ic n="x" s={18} c="text-neutral-400" /></button>
            </div>
            <div className="space-y-4">
              {[
                { label:"Lottery Number (6 Digits)", key:"number", type:"text",   placeholder:"000000", maxLength:6, mono:true },
                { label:"Quantity",                  key:"quantity",type:"number", placeholder:"0" },
                { label:"Price per Ticket (฿)",      key:"price",  type:"number", placeholder:"80" },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-xs font-black text-neutral-700 mb-2 block uppercase tracking-widest">{f.label}</label>
                  <input type={f.type} placeholder={f.placeholder} maxLength={f.maxLength}
                    value={newTicket[f.key]}
                    onChange={e => setNewTicket(t => ({ ...t, [f.key]: f.key === "number" ? e.target.value.replace(/\D/g,"").slice(0,6) : e.target.value }))}
                    className={`w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:outline-none focus:border-purple-600 text-lg font-black text-center tracking-widest transition-all ${f.mono ? "font-mono" : ""}`} />
                </div>
              ))}
              {newTicket.number && newTicket.quantity && newTicket.price && (
                <div className="bg-purple-50 border-2 border-purple-200 rounded-xl p-4">
                  <p className="text-xs font-black text-purple-600 uppercase tracking-widest mb-2">Summary</p>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between"><span className="text-neutral-600 font-bold">Number:</span><span className="font-mono font-black">{newTicket.number}</span></div>
                    <div className="flex justify-between"><span className="text-neutral-600 font-bold">Quantity:</span><span className="font-black">{newTicket.quantity} tickets</span></div>
                    <div className="flex justify-between"><span className="text-neutral-600 font-bold">Price Each:</span><span className="font-black">฿{newTicket.price}</span></div>
                    <div className="flex justify-between pt-2 border-t-2 border-purple-200">
                      <span className="font-black text-purple-600 uppercase tracking-widest">Total Value:</span>
                      <span className="text-lg font-black text-purple-600">฿{parseInt(newTicket.quantity||0) * parseInt(newTicket.price||0)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowAddModal(false)} className="flex-1 py-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl font-black text-sm transition-all">Cancel</button>
              <button onClick={handleAddNewTicket} className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-200 transition-all">
                <Ic n="plus" s={16} /> Add to Inventory
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── FINANCIAL DATA ──
const FINANCIAL_SUMMARY = { totalRevenue:247680, totalProfit:89280, totalCost:158400, roi:56.4, profitMargin:36.1, totalInventoryValue:128400, cashOnHand:89280, pendingRevenue:45600 };

const PERF_DATA = {
  week:    [{ period:"Week 1",  revenue:15200,  profit:5472  }, { period:"Week 2",  revenue:16800,  profit:6048  }, { period:"Week 3",  revenue:14600,  profit:5256  }, { period:"Week 4",  revenue:18080,  profit:6509  }],
  month:   [{ period:"Oct",     revenue:52000,  profit:18720 }, { period:"Nov",     revenue:61200,  profit:22032 }, { period:"Dec",     revenue:68400,  profit:24624 }, { period:"Jan",     revenue:54800,  profit:19728 }, { period:"Feb",     revenue:58600,  profit:21096 }, { period:"Mar",     revenue:65680,  profit:23645 }],
  quarter: [{ period:"Q3 2025", revenue:145000, profit:52200 }, { period:"Q4 2025", revenue:181600, profit:65376 }, { period:"Q1 2026", revenue:179080, profit:64469 }],
  year:    [{ period:"2023",    revenue:384000, profit:138240}, { period:"2024",    revenue:456800, profit:164448}, { period:"2025",    revenue:505680, profit:182045}],
};

const COST_BREAKDOWN = [
  { category:"Lottery Tickets", amount:128400, percentage:81, color:"bg-purple-500" },
  { category:"Platform Fees",   amount:18960,  percentage:12, color:"bg-blue-500"   },
  { category:"Marketing",       amount:7920,   percentage:5,  color:"bg-green-500"  },
  { category:"Operations",      amount:3120,   percentage:2,  color:"bg-orange-500" },
];

const REV_STREAMS = {
  week:    [{ source:"Marketplace Sales", revenue:11200, percentage:62, trend:"+15%" }, { source:"Direct Sales", revenue:4500,  percentage:25, trend:"+10%" }, { source:"Premium Bundles", revenue:1800, percentage:10, trend:"+50%" }, { source:"Subscription Orders", revenue:580,  percentage:3,  trend:"+20%" }],
  month:   [{ source:"Marketplace Sales", revenue:44600, percentage:68, trend:"+12%" }, { source:"Direct Sales", revenue:13100, percentage:20, trend:"+8%"  }, { source:"Premium Bundles", revenue:5900, percentage:9,  trend:"+45%" }, { source:"Subscription Orders", revenue:2080, percentage:3,  trend:"+18%" }],
  quarter: [{ source:"Marketplace Sales", revenue:121900,percentage:68, trend:"+14%" }, { source:"Direct Sales", revenue:35800, percentage:20, trend:"+9%"  }, { source:"Premium Bundles", revenue:16100,percentage:9,  trend:"+48%" }, { source:"Subscription Orders", revenue:5280, percentage:3,  trend:"+22%" }],
  year:    [{ source:"Marketplace Sales", revenue:344060,percentage:68, trend:"+16%" }, { source:"Direct Sales", revenue:101296,percentage:20, trend:"+11%" }, { source:"Premium Bundles", revenue:45612,percentage:9,  trend:"+52%" }, { source:"Subscription Orders", revenue:14712,percentage:3,  trend:"+25%" }],
};

const PROFIT_ANALYSIS = [
  { metric:"Gross Profit",    value:89280,   change:"+14.2%", isPositive:true },
  { metric:"Net Profit",      value:67410,   change:"+11.8%", isPositive:true },
  { metric:"Operating Margin",value:"36.1%", change:"+2.3%",  isPositive:true },
  { metric:"Break-even Point",value:"฿42,000",change:"-8%",   isPositive:true },
];

const INVENTORY_METRICS = [
  { label:"Total Inventory Value", value:128400,  iconN:"pkg",      color:"purple" },
  { label:"Fast-Moving Stock",     value:48960,   iconN:"zap",      color:"green"  },
  { label:"Slow-Moving Stock",     value:25680,   iconN:"calendar", color:"red"    },
  { label:"Stock Turnover Rate",   value:"3.2x",  iconN:"trending", color:"blue"   },
];

const UPCOMING_POTENTIAL = [
  { draw:"Apr 1, 2026",  projectedRevenue:68000, confidence:87, tickets:112 },
  { draw:"Apr 16, 2026", projectedRevenue:72400, confidence:84, tickets:98  },
  { draw:"May 1, 2026",  projectedRevenue:65200, confidence:79, tickets:105 },
];

const STREAM_DESC = {
  "Marketplace Sales":    "Revenue from tickets sold through the LottoPhy public marketplace",
  "Direct Sales":         "Revenue from customers who purchase directly from your seller profile",
  "Premium Bundles":      "Revenue from curated ticket packages and combo deals you create",
  "Subscription Orders":  "Recurring revenue from customers with automatic monthly ticket subscriptions",
};

function PageFinancial() {
  const [timeframe, setTimeframe] = useState("month");
  const [hoveredStream, setHoveredStream] = useState(null);

  const perfData = PERF_DATA[timeframe];
  const maxRev   = Math.max(...perfData.map(d => d.revenue));
  const maxH     = 160;

  // คำนวณ metrics จาก perfData ที่เลือก
  const totalRev    = perfData.reduce((s, d) => s + d.revenue, 0);
  const totalProfit = perfData.reduce((s, d) => s + d.profit,  0);
  const roi         = ((totalProfit / (totalRev - totalProfit)) * 100).toFixed(1);
  const invValue    = FINANCIAL_SUMMARY.totalInventoryValue; // inventory value ไม่เปลี่ยนตาม timeframe

  const tfDesc = { week:"Weekly breakdown of current month", month:"Monthly performance over last 6 months", quarter:"Quarterly performance over last year", year:"Annual performance over last 3 years" };

  const colorMap = {
    purple: { bg:"bg-purple-50", border:"border-purple-200", icon:"text-purple-600", text:"text-purple-900" },
    green:  { bg:"bg-green-50",  border:"border-green-200",  icon:"text-green-600",  text:"text-green-900"  },
    red:    { bg:"bg-red-50",    border:"border-red-200",    icon:"text-red-600",    text:"text-red-900"    },
    blue:   { bg:"bg-blue-50",   border:"border-blue-200",   icon:"text-blue-600",   text:"text-blue-900"   },
  };

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-neutral-900">Financial Overview</h2>
          <p className="text-neutral-500 mt-1">Comprehensive profit, ROI, and revenue analytics</p>
        </div>
        <div className="flex items-center gap-2 bg-white border-2 border-neutral-200 rounded-xl p-1">
          {["week","month","quarter","year"].map(p => (
            <button key={p} onClick={() => setTimeframe(p)}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${timeframe === p ? "bg-purple-600 text-white" : "text-neutral-500 hover:text-neutral-900"}`}>
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label:"Total Revenue",   value:`฿${totalRev.toLocaleString()}`,    badge:"+14%", bg:"bg-green-600",  gb:"from-green-50 to-emerald-50",   bb:"border-green-200",   sub:tfDesc[timeframe],               icon:"dollar"   },
          { label:"Total Profit",    value:`฿${totalProfit.toLocaleString()}`,  badge:"+11%", bg:"bg-purple-600", gb:"from-purple-50 to-violet-50",   bb:"border-purple-200",  sub:`${((totalProfit/totalRev)*100).toFixed(1)}% margin`, icon:"trending" },
          { label:"ROI",             value:`${roi}%`,                           badge:"+8%",  bg:"bg-blue-600",   gb:"from-blue-50 to-cyan-50",       bb:"border-blue-200",    sub:"Return on Investment",          icon:"percent"  },
          { label:"Inventory Value", value:`฿${invValue.toLocaleString()}`,     badge:"3.2x", bg:"bg-orange-600", gb:"from-orange-50 to-amber-50",    bb:"border-orange-200",  sub:"Current stock value",           icon:"pkg"      },
        ].map((c, i) => (
          <div key={i} className={`bg-gradient-to-br ${c.gb} border-2 ${c.bb} rounded-2xl p-6`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`w-12 h-12 ${c.bg} rounded-xl flex items-center justify-center`}>
                <Ic n={c.icon} s={24} c="text-white" />
              </div>
              <div className={`flex items-center gap-1 ${c.bg} text-white rounded-lg px-2 py-1`}>
                <Ic n="trending" s={12} />
                <span className="text-[10px] font-black">{c.badge}</span>
              </div>
            </div>
            <p className="text-xs font-black uppercase tracking-widest mb-1 text-neutral-600">{c.label}</p>
            <p className="text-3xl font-black text-neutral-900">{c.value}</p>
            <p className="text-[10px] mt-2 font-bold text-neutral-500">{c.sub}</p>
          </div>
        ))}
      </div>

      {/* Revenue & Profit Trend Chart */}
      <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-xl font-black text-neutral-900 flex items-center gap-2">
              <Ic n="bar" s={20} c="text-purple-600" /> Revenue & Profit Trends
            </h3>
            <p className="text-xs text-neutral-500 mt-1">{tfDesc[timeframe]}</p>
          </div>
        </div>
        <div className={`grid gap-6`} style={{ gridTemplateColumns: `repeat(${perfData.length}, 1fr)` }}>
          {perfData.map((d, i) => {
            const pm = ((d.profit / d.revenue) * 100).toFixed(0);
            const rh = (d.revenue / maxRev) * maxH;
            const ph = (d.profit  / maxRev) * maxH;
            return (
              <div key={`${timeframe}-${i}`} className="flex flex-col items-center">
                <div className="relative w-full flex items-end justify-center gap-2 mb-3" style={{ height:`${maxH}px` }}>
                  <div className="flex flex-col items-center justify-end flex-1">
                    <div className="w-full bg-gradient-to-t from-neutral-300 to-neutral-400 rounded-t-lg transition-all duration-700" style={{ height:`${rh}px` }} />
                  </div>
                  <div className="flex flex-col items-center justify-end flex-1">
                    <div className="w-full bg-gradient-to-t from-purple-400 to-purple-500 rounded-t-lg transition-all duration-700" style={{ height:`${ph}px` }} />
                  </div>
                </div>
                <p className="text-sm font-black text-neutral-900 mb-1">{d.period}</p>
                <p className="text-xs text-neutral-600 font-bold">฿{(d.revenue/1000).toFixed(0)}k</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                  <p className="text-[10px] text-purple-600 font-black">{pm}%</p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-8 pt-6 border-t border-neutral-200 flex items-center justify-center gap-8">
          <div className="flex items-center gap-2"><div className="w-4 h-4 bg-gradient-to-t from-neutral-300 to-neutral-400 rounded" /><span className="text-sm font-bold text-neutral-600">Revenue</span></div>
          <div className="flex items-center gap-2"><div className="w-4 h-4 bg-gradient-to-t from-purple-400 to-purple-500 rounded" /><span className="text-sm font-bold text-neutral-600">Profit</span></div>
        </div>
      </div>

      {/* Cost Breakdown + Revenue Streams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cost Breakdown */}
        <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-black text-neutral-900 flex items-center gap-2"><Ic n="dollar" s={20} c="text-purple-600" /> Cost Breakdown</h3>
              <p className="text-xs text-neutral-500 mt-1">Where your money goes</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black text-neutral-900">฿{FINANCIAL_SUMMARY.totalCost.toLocaleString()}</p>
              <p className="text-[10px] text-neutral-500 font-bold">Total Cost</p>
            </div>
          </div>
          <div className="space-y-3">
            {COST_BREAKDOWN.map((item, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-black text-neutral-900">{item.category}</span>
                  <span className="text-sm font-black text-neutral-600">{item.percentage}%</span>
                </div>
                <div className="relative h-3 bg-neutral-100 rounded-full overflow-hidden">
                  <div className={`h-full ${item.color} transition-all duration-700`} style={{ width:`${item.percentage}%` }} />
                </div>
                <p className="text-[10px] text-neutral-500 font-bold mt-1">฿{item.amount.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Streams */}
        <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-black text-neutral-900 flex items-center gap-2"><Ic n="cart" s={20} c="text-purple-600" /> Revenue Streams</h3>
              <p className="text-xs text-neutral-500 mt-1">Income by sales channel</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black text-neutral-900">฿{FINANCIAL_SUMMARY.totalRevenue.toLocaleString()}</p>
              <p className="text-[10px] text-neutral-500 font-bold">Total Revenue</p>
            </div>
          </div>
          <div className="space-y-4">
            {REV_STREAMS[timeframe].map((stream, i) => (
              <div key={i} className="relative group"
                onMouseEnter={() => setHoveredStream(stream.source)}
                onMouseLeave={() => setHoveredStream(null)}>
                <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-xl group-hover:bg-purple-50 transition-colors border border-neutral-100 cursor-help">
                  <div className="flex-1">
                    <p className="text-sm font-black text-neutral-900">{stream.source}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">{stream.percentage}% of total</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-purple-600">฿{stream.revenue.toLocaleString()}</p>
                    <p className="text-[10px] font-bold text-green-600 flex items-center justify-end gap-1">
                      <Ic n="trending" s={10} /> {stream.trend}
                    </p>
                  </div>
                </div>
                {hoveredStream === stream.source && (
                  <div className="absolute z-50 left-0 right-0 -bottom-2 transform translate-y-full bg-neutral-900 text-white text-xs p-3 rounded-lg shadow-lg">
                    <div className="absolute -top-1.5 left-6 w-3 h-3 bg-neutral-900 transform rotate-45" />
                    <p className="font-bold leading-relaxed">{STREAM_DESC[stream.source]}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Profit Analysis */}
      <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
        <div className="mb-6">
          <h3 className="text-xl font-black text-neutral-900 flex items-center gap-2"><Ic n="search" s={20} c="text-purple-600" /> Profit Analysis</h3>
          <p className="text-xs text-neutral-500 mt-1">Deep dive into profitability metrics</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {PROFIT_ANALYSIS.map((item, i) => (
            <div key={i} className="bg-gradient-to-br from-neutral-50 to-white border-2 border-neutral-200 rounded-xl p-4">
              <div className="flex items-start justify-between mb-3">
                <p className="text-xs font-black text-neutral-600 uppercase tracking-widest">{item.metric}</p>
                <div className={`flex items-center gap-1 ${item.isPositive ? "text-green-600" : "text-red-600"} text-[10px] font-black`}>
                  <Ic n="trending" s={12} /> {item.change}
                </div>
              </div>
              <p className="text-2xl font-black text-neutral-900">
                {typeof item.value === "string" ? item.value : `฿${item.value.toLocaleString()}`}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Inventory Financial Metrics */}
      <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
        <div className="mb-6">
          <h3 className="text-xl font-black text-neutral-900 flex items-center gap-2"><Ic n="dollar" s={20} c="text-purple-600" /> Inventory Financial Metrics</h3>
          <p className="text-xs text-neutral-500 mt-1">Stock value and turnover analysis</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {INVENTORY_METRICS.map((metric, i) => {
            const c = colorMap[metric.color];
            return (
              <div key={i} className={`${c.bg} border-2 ${c.border} rounded-xl p-4`}>
                <div className={`w-10 h-10 bg-white rounded-lg flex items-center justify-center mb-3 border ${c.border}`}>
                  <Ic n={metric.iconN} s={20} c={c.icon} />
                </div>
                <p className="text-xs font-black text-neutral-600 uppercase tracking-widest mb-2">{metric.label}</p>
                <p className={`text-2xl font-black ${c.text}`}>
                  {typeof metric.value === "string" ? metric.value : `฿${metric.value.toLocaleString()}`}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming Revenue Potential */}
      <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-black text-neutral-900 flex items-center gap-2"><Ic n="calendar" s={20} c="text-purple-600" /> Upcoming Revenue Potential</h3>
            <p className="text-xs text-neutral-500 mt-1">Projected earnings from next draws</p>
          </div>
          <div className="flex items-center gap-2 bg-purple-50 border border-purple-200 rounded-lg px-3 py-2">
            <Ic n="search" s={14} c="text-purple-600" />
            <span className="text-xs font-black text-purple-600">Total: ฿{UPCOMING_POTENTIAL.reduce((s,p) => s+p.projectedRevenue,0).toLocaleString()}</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {UPCOMING_POTENTIAL.map((p, i) => (
            <div key={i} className="bg-gradient-to-br from-purple-50 to-violet-50 border-2 border-purple-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Ic n="calendar" s={16} c="text-purple-600" />
                <p className="text-sm font-black text-neutral-900">{p.draw}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-600 font-bold">Projected Revenue</span>
                  <span className="text-lg font-black text-purple-600">฿{p.projectedRevenue.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-600 font-bold">Confidence</span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-2 bg-neutral-200 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-purple-500 to-purple-600" style={{ width:`${p.confidence}%` }} />
                    </div>
                    <span className="text-xs font-black text-purple-600">{p.confidence}%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-purple-200">
                  <span className="text-xs text-neutral-600 font-bold">Available Tickets</span>
                  <span className="text-sm font-black text-neutral-900">{p.tickets} tickets</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cash Flow Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label:"Cash on Hand",     value:`฿${FINANCIAL_SUMMARY.cashOnHand.toLocaleString()}`,    sub:"Available for use",       icon:"dollar",   bg:"bg-green-600",  gb:"from-green-50 to-emerald-50",  bb:"border-green-200",  tc:"text-green-700",  vc:"text-green-900"  },
          { label:"Pending Revenue",  value:`฿${FINANCIAL_SUMMARY.pendingRevenue.toLocaleString()}`, sub:"Awaiting draw results",   icon:"calendar", bg:"bg-blue-600",   gb:"from-blue-50 to-cyan-50",      bb:"border-blue-200",   tc:"text-blue-700",   vc:"text-blue-900"   },
          { label:"Projected Growth", value:"+18.4%",                                                sub:"Next quarter estimate",   icon:"trending", bg:"bg-purple-600", gb:"from-purple-50 to-violet-50",  bb:"border-purple-200", tc:"text-purple-700", vc:"text-purple-900" },
        ].map((c, i) => (
          <div key={i} className={`bg-gradient-to-br ${c.gb} border-2 ${c.bb} rounded-xl p-6`}>
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-12 h-12 ${c.bg} rounded-xl flex items-center justify-center`}>
                <Ic n={c.icon} s={24} c="text-white" />
              </div>
              <div>
                <p className={`text-xs font-black ${c.tc} uppercase tracking-widest`}>{c.label}</p>
                <p className={`text-2xl font-black ${c.vc}`}>{c.value}</p>
              </div>
            </div>
            <p className={`text-[10px] ${c.tc} font-bold flex items-center gap-1`}>
              <Ic n="check" s={12} /> {c.sub}
            </p>
          </div>
        ))}
      </div>

    </div>
  );
}

function PageSellerAI() {
  const [sellerBundles, setSellerBundles] = useState([]);
  const [msgs, setMsgs] = useState([
    { role:"assistant", content:"Hello! I'm your LottoPhy AI Sales Assistant. I can help you optimize inventory, understand customer patterns, and create smart bundles. How can I help you today?" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [showAI, setShowAI] = useState(true);

  const fastMovers = DETAILED_INVENTORY.filter(i => i.velocity === "fast");

  function sendMessage() {
    if (!chatInput.trim()) return;
    const q = chatInput;
    setChatInput("");
    setMsgs(m => [...m,
      { role:"user", content: q },
      { role:"assistant", content:`Based on your inventory data, here's what I found regarding "${q}": [AI analysis shows you have ${fastMovers.length} fast-movers. Your top seller is 428604 with 89 sales. Numbers ending in '04' are trending 45% higher. Consider bundling slow movers with hot picks for maximum clearance.]` }
    ]);
  }

  function handleAddBundle(bundle) {
    const availableUntil = new Date(Date.now() + 14*24*60*60*1000).toISOString();
    setSellerBundles(prev => [...prev, {
      id: Date.now(), name: bundle.name, tickets: bundle.tickets,
      composition: bundle.composition, price: bundle.recommendedPrice,
      originalPrice: bundle.normalPrice, discount: bundle.discount,
      availableUntil, createdAt: new Date().toISOString(),
    }]);
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-black text-neutral-900">AI Sales Assistant</h2>
        <p className="text-neutral-500 mt-1">Smart bundling strategies and AI-powered insights for your inventory</p>
      </div>

      {/* AI Bundle Recommendations */}
      <div className="bg-gradient-to-br from-purple-50 to-white rounded-2xl border-2 border-purple-200 p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-xl font-black text-neutral-900 flex items-center gap-2">
              <Ic n="sparkles" s={20} c="text-purple-600" /> AI Bundle Recommendations
            </h3>
            <p className="text-xs text-neutral-500 mt-1">Smart bundling strategies: Fast + Medium + Slow combinations</p>
          </div>
          <div className="bg-purple-600 text-white px-3 py-1 rounded-full text-xs font-black">POWERED BY AI</div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {BUNDLE_SUGGESTIONS.map(bundle => (
            <div key={bundle.id} className="bg-white border-2 border-purple-200 rounded-xl p-4 hover:border-purple-400 hover:shadow-md transition-all">
              {/* Header row: name + price */}
              <div className="flex items-start justify-between mb-2.5">
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-black text-neutral-900 truncate">{bundle.name}</h4>
                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                    <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-full ${bundle.expectedSales === "High" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>{bundle.expectedSales} Demand</span>
                    <span className="text-[8px] font-black px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700">{bundle.composition.fast}F+{bundle.composition.medium}M+{bundle.composition.slow}S</span>
                  </div>
                </div>
                <div className="text-right ml-2 shrink-0">
                  <p className="text-[10px] text-neutral-400 line-through">฿{bundle.normalPrice}</p>
                  <p className="text-base font-black text-purple-600">฿{bundle.recommendedPrice}</p>
                </div>
              </div>

              {/* Included Numbers */}
              <div className="flex flex-wrap gap-1 mb-2.5">
                {bundle.tickets.map((t, i) => {
                  const item = DETAILED_INVENTORY.find(x => x.number === t);
                  return (
                    <span key={i} className={`text-[9px] font-mono font-black border rounded px-1.5 py-0.5 ${item?.velocity === "fast" ? "bg-green-50 border-green-200 text-green-800" : item?.velocity === "medium" ? "bg-blue-50 border-blue-200 text-blue-800" : "bg-red-50 border-red-200 text-red-800"}`}>{t}</span>
                  );
                })}
              </div>

              {/* Reasoning */}
              <p className="text-[10px] text-purple-700 leading-snug mb-2.5 bg-purple-50 border border-purple-100 rounded-lg px-2.5 py-1.5">{bundle.reasoning}</p>

              {/* Stats + Button row */}
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-green-50 rounded-lg py-1 text-center"><p className="text-[8px] text-green-600 font-bold">Discount</p><p className="text-xs font-black text-green-700">{bundle.discount}%</p></div>
                <div className="flex-1 bg-blue-50 rounded-lg py-1 text-center"><p className="text-[8px] text-blue-600 font-bold">Confidence</p><p className="text-xs font-black text-blue-700">{bundle.confidence}%</p></div>
                <button onClick={() => handleAddBundle(bundle)}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg font-black text-[10px] flex items-center justify-center gap-1 transition-all">
                  <Ic n="pkg" s={12} /> Add
                </button>
              </div>
            </div>
          ))}
        </div>

        {sellerBundles.length > 0 && (
          <div className="mt-6 pt-6 border-t-2 border-purple-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-black text-neutral-900 flex items-center gap-2">
                <Ic n="check" s={16} c="text-green-600" /> Active Bundles ({sellerBundles.length})
              </h4>
              <button onClick={() => alert(`Successfully deployed ${sellerBundles.length} bundle(s) to marketplace!`)}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-black text-xs flex items-center gap-2 transition-all">
                <Ic n="sparkles" s={14} /> Deploy to Marketplace
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {sellerBundles.map(b => {
                const daysLeft = Math.ceil((new Date(b.availableUntil) - new Date()) / (1000*60*60*24));
                return (
                  <div key={b.id} className="bg-green-50 border-2 border-green-200 rounded-lg p-3">
                    <div className="flex items-start justify-between mb-2">
                      <div><p className="text-xs font-black text-neutral-900">{b.name}</p><p className="text-[9px] text-green-700 font-bold">{b.composition.fast}F + {b.composition.medium}M + {b.composition.slow}S</p></div>
                      <div className="text-right"><p className="text-sm font-black text-green-700">฿{b.price}</p><p className="text-[8px] text-neutral-500">{daysLeft}d left</p></div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {b.tickets.map((t, i) => <span key={i} className="text-[8px] font-mono font-black bg-white px-1.5 py-0.5 rounded text-neutral-700">{t}</span>)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* AI Sales Assistant Chat */}
      <div className="bg-white rounded-2xl border-2 border-neutral-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Ic n="bot" s={20} c="text-purple-600" />
            <h3 className="text-xl font-black text-neutral-900">LottoPhy AI Sales Assistant</h3>
          </div>
          <button onClick={() => setShowAI(v => !v)} className="text-neutral-400 hover:text-neutral-700 transition-colors">
            <Ic n={showAI ? "chevUp" : "chevDown"} s={20} />
          </button>
        </div>
        {showAI && (
          <div className="space-y-4">
            <div className="bg-neutral-50 rounded-xl p-4 max-h-64 overflow-y-auto space-y-3">
              {msgs.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`rounded-lg p-3 max-w-[80%] text-xs leading-relaxed ${msg.role === "user" ? "bg-purple-600 text-white" : "bg-white border-2 border-purple-200 text-neutral-900"}`}>
                    {msg.role === "assistant" && (
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Ic n="sparkles" s={12} c="text-purple-600" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-purple-600">AI</span>
                      </div>
                    )}
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Ic n="zap" s={14} c="text-neutral-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Quick Questions</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {SUGGESTED_QUESTIONS.map((q, i) => (
                  <button key={i} onClick={() => setChatInput(q)}
                    className="bg-neutral-50 hover:bg-purple-50 border border-neutral-200 hover:border-purple-300 rounded-lg p-2 text-xs font-bold text-neutral-700 hover:text-purple-600 transition-all text-left">
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <input type="text" placeholder="Ask me anything about your inventory, sales, or customers..."
                value={chatInput} onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendMessage()}
                className="flex-1 px-4 py-3 border-2 border-neutral-200 rounded-xl focus:outline-none focus:border-purple-600 text-sm transition-all" />
              <button onClick={sendMessage}
                className="px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-black text-sm flex items-center gap-2 transition-all">
                <Ic n="send" s={16} /> Send
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PageCustomers() {
  const [search, setSearch] = useState("");
  const filtered = CUSTOMERS.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.includes(search));
  const total = CUSTOMERS.reduce((s, c) => s + parseInt(c.totalSpent.replace(/[^\d]/g, "")), 0);
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div><h2 className="text-3xl font-black">Customer Channel</h2><p className="text-neutral-500 mt-1">Connect with customers and track activity</p></div>
        <button className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-lg shadow-purple-200 flex items-center gap-2 font-bold text-sm"><Ic n="users" s={18} /> Add Customer</button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <StatCard title="Total Customers" value={CUSTOMERS.length} iconBg="bg-blue-50" icon={<Ic n="users" s={22} c="text-blue-600" />} badge="All" badgeColor="blue" />
        <StatCard title="VIP Customers" value={CUSTOMERS.filter(c => c.status === "vip").length} iconBg="bg-amber-50" icon={<Ic n="star" s={22} c="text-amber-600" />} badge="VIP" badgeColor="amber" />
        <StatCard title="Total Revenue" value={"฿" + total.toLocaleString()} iconBg="bg-green-50" icon={<Ic n="dollar" s={22} c="text-green-600" />} badge="+14%" badgeColor="green" />
        <StatCard title="Return Rate" value="87%" iconBg="bg-red-50" icon={<Ic n="trending" s={22} c="text-red-600" />} badge="Excellent" badgeColor="red" />
      </div>
      <div className="relative">
        <Ic n="search" s={18} c="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input type="text" placeholder="Search customers..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-11 pr-4 py-3 border border-neutral-300 rounded-xl focus:outline-none focus:border-purple-600 transition-all" />
      </div>
      <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="bg-neutral-50 border-b border-neutral-200">{["Customer", "Contact", "Purchases", "Spent", "Favorite", "Last Visit", "Status"].map(h => <th key={h} className="px-5 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400 whitespace-nowrap">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-neutral-100">
              {filtered.map(c => (
                <tr key={c.id} className="hover:bg-purple-50/20 transition-colors">
                  <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="w-9 h-9 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center text-white text-base">👤</div><div><p className="text-sm font-bold">{c.name}</p><p className="text-xs text-neutral-400">{c.email}</p></div></div></td>
                  <td className="px-5 py-4 text-sm text-neutral-600 whitespace-nowrap">{c.phone}</td>
                  <td className="px-5 py-4 text-sm font-bold text-center">{c.totalPurchases}</td>
                  <td className="px-5 py-4 text-sm font-bold text-green-600">{c.totalSpent}</td>
                  <td className="px-5 py-4"><span className="text-xs bg-neutral-100 px-2 py-1 rounded-full whitespace-nowrap">{c.favoriteCategory}</span></td>
                  <td className="px-5 py-4 text-sm text-neutral-500 whitespace-nowrap">{c.lastPurchase}</td>
                  <td className="px-5 py-4"><span className={`text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap ${c.status === "vip" ? "bg-amber-50 text-amber-600 border border-amber-200" : c.status === "active" ? "bg-green-50 text-green-600" : "bg-neutral-100 text-neutral-600"}`}>{c.status === "vip" ? "⭐ VIP" : c.status === "active" ? "Active" : "Regular"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── USER PROFILE PANEL ──
function SellerProfilePanel({ onClose }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [editMode, setEditMode]   = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [profile, setProfile] = useState({
    name: "Somkit Thananon", shop: "Somkit Lottery",
    email: "somkit@email.com", phone: "+66 81 234 5678",
    lineId: "@somkit_shop", handle: "@somkit.lotto",
    desc: "จำหน่ายล็อตเตอรี่ทุกงวด ได้รับความไว้วางใจมากกว่า 3 ปี ส่งไว มีประกัน",
  });
  const [editForm, setEditForm] = useState({ ...profile });

  function handleSave() {
    setProfile({ ...editForm });
    setEditMode(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  const TABS = [["overview","ภาพรวม"], ["payout","Payout"], ["shop","ข้อมูลร้านค้า"]];

  const REV_STREAMS = [
    { label:"Marketplace Sales", pct:68, color:"bg-purple-500" },
    { label:"Direct Sales",      pct:20, color:"bg-blue-500"   },
    { label:"Premium Bundles",   pct:9,  color:"bg-teal-500"   },
    { label:"Subscriptions",     pct:3,  color:"bg-amber-500"  },
  ];

  const accentText = "text-purple-600";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md h-full flex flex-col shadow-2xl overflow-hidden">

        {savedToast && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-green-600 text-white px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 shadow-lg">
            <Ic n="check" s={14} /> บันทึกข้อมูลสำเร็จ
          </div>
        )}

        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 p-5 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center font-black text-xl">SK</div>
              <div>
                <p className="font-black text-lg leading-none">
                  {profile.name.split(" ")[0]} {profile.name.split(" ")[1]?.[0]}.
                </p>
                <p className="text-white/60 text-xs mt-1">{profile.handle}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="bg-yellow-400 text-yellow-900 text-[9px] font-black px-2 py-0.5 rounded-full">⭐ GOLD</span>
                  <span className="text-white/60 text-xs">Seller · Jan 2022</span>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center">
              <Ic n="x" s={16} c="text-white" />
            </button>
          </div>
          {/* KPI strip */}
          <div className="grid grid-cols-3 gap-2">
            {[["฿247k","Revenue"],["2,914","Tickets"],["36.1%","Margin"]].map(([v,l]) => (
              <div key={l} className="bg-white/10 rounded-xl py-2.5 text-center">
                <p className="font-black text-base">{v}</p>
                <p className="text-white/60 text-[10px] font-bold">{l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-neutral-100">
          {TABS.map(([id, label]) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={`flex-1 py-3 text-xs font-black transition-all border-b-2 ${activeTab === id ? "border-purple-600 text-purple-600" : "border-transparent text-neutral-400 hover:text-neutral-600"}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">

          {/* ── OVERVIEW TAB ── */}
          {activeTab === "overview" && (
            <div className="p-5 space-y-4">

              {/* Quick stats grid — เหมือน Member แต่ seller-specific */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon:"trending", label:"คำสั่งซื้อวันนี้",  value:"23",       sub:"ใบ",          bg:"bg-green-50",  border:"border-green-200",  vc:"text-green-700"  },
                  { icon:"check",    label:"จัดส่งแล้ว",        value:"18",       sub:"ใบ / วันนี้", bg:"bg-blue-50",   border:"border-blue-200",   vc:"text-blue-700"   },
                  { icon:"zap",      label:"สต็อกเหลือ",        value:"359",      sub:"ใบ",          bg:"bg-amber-50",  border:"border-amber-200",  vc:"text-amber-700"  },
                  { icon:"star",     label:"Rating",            value:"4.9★",     sub:"128 reviews", bg:"bg-purple-50", border:"border-purple-200", vc:"text-purple-700" },
                ].map(c => (
                  <div key={c.label} className={`${c.bg} border ${c.border} rounded-xl p-3.5`}>
                    <Ic n={c.icon} s={18} c={`${c.vc} mb-2`} />
                    <p className={`text-xl font-black ${c.vc}`}>{c.value}</p>
                    <p className="text-[10px] text-neutral-500 mt-0.5">{c.sub}</p>
                    <p className="text-[9px] text-neutral-400">{c.label}</p>
                  </div>
                ))}
              </div>

              {/* Revenue breakdown */}
              <div className="bg-white border border-neutral-200 rounded-xl p-4">
                <p className="text-xs font-black text-neutral-500 uppercase tracking-widest mb-3">Revenue Breakdown</p>
                <div className="space-y-2.5">
                  {REV_STREAMS.map(s => (
                    <div key={s.label}>
                      <div className="flex justify-between mb-1">
                        <span className="text-xs font-bold text-neutral-700">{s.label}</span>
                        <span className="text-xs font-black text-neutral-600">{s.pct}%</span>
                      </div>
                      <div className="h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                        <div className={`h-full ${s.color} rounded-full`} style={{ width:`${s.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trust metrics */}
              <div className="bg-white border border-neutral-200 rounded-xl p-4">
                <p className="text-xs font-black text-neutral-500 uppercase tracking-widest mb-3">Trust Metrics</p>
                <div className="space-y-2">
                  {[
                    ["Response rate",     "98%",   "text-green-600"],
                    ["Order completion",  "99.2%", "text-green-600"],
                    ["Repeat customers",  "67%",   "text-purple-600"],
                    ["Avg. response time","< 1 hr","text-neutral-700"],
                  ].map(([l,v,c]) => (
                    <div key={l} className="flex items-center justify-between py-1 border-b border-neutral-50 last:border-0">
                      <span className="text-xs text-neutral-500">{l}</span>
                      <span className={`text-xs font-black ${c}`}>{v}</span>
                    </div>
                  ))}
                </div>
                {/* Badges */}
                <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-neutral-100">
                  {["✓ Verified ID","📦 Fast Delivery","💬 Quick Reply","🔁 High Retention"].map(b => (
                    <span key={b} className="text-[10px] px-2 py-0.5 rounded-full border border-neutral-200 text-neutral-600">{b}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── PAYOUT TAB ── */}
          {activeTab === "payout" && (
            <div className="p-5 space-y-4">
              <p className="text-xs font-black text-neutral-500 uppercase tracking-widest">การตั้งค่าการรับเงิน</p>

              {/* Cash flow */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label:"Cash on Hand",   value:"฿89,280", bg:"bg-green-50",  border:"border-green-200",  vc:"text-green-800",  icon:"check"    },
                  { label:"Pending Payout", value:"฿45,600", bg:"bg-blue-50",   border:"border-blue-200",   vc:"text-blue-800",   icon:"calendar" },
                ].map(c => (
                  <div key={c.label} className={`${c.bg} border ${c.border} rounded-xl p-4`}>
                    <Ic n={c.icon} s={18} c={`${c.vc} mb-2`} />
                    <p className={`text-lg font-black ${c.vc}`}>{c.value}</p>
                    <p className="text-[10px] text-neutral-500 mt-0.5">{c.label}</p>
                  </div>
                ))}
              </div>

              {/* Bank accounts */}
              <div className="bg-white border border-neutral-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-black text-neutral-500 uppercase tracking-widest">บัญชีธนาคาร</p>
                  <button className="text-xs font-bold text-purple-600 flex items-center gap-1"><Ic n="pencil" s={12} /> แก้ไข</button>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-[10px] font-black text-purple-700">SCB</div>
                  <div>
                    <p className="text-sm font-black text-neutral-800">ธนาคารไทยพาณิชย์</p>
                    <p className="text-xs text-neutral-400">xxx-x-xx678-x</p>
                  </div>
                  <span className="ml-auto text-[9px] font-black bg-green-50 text-green-700 border border-green-200 px-2 py-1 rounded-full">✓ Verified</span>
                </div>
                <div className="flex items-center gap-3 pt-2 border-t border-neutral-100">
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-[9px] font-black text-green-700">PP</div>
                  <div>
                    <p className="text-sm font-black text-neutral-800">PromptPay</p>
                    <p className="text-xs text-neutral-400">+66 81 234 5678</p>
                  </div>
                  <span className="ml-auto text-[9px] font-black bg-green-50 text-green-700 border border-green-200 px-2 py-1 rounded-full">✓ Verified</span>
                </div>
              </div>

              {/* Payout settings */}
              <div className="bg-white border border-neutral-200 rounded-xl p-4 space-y-2.5">
                <p className="text-xs font-black text-neutral-500 uppercase tracking-widest mb-1">ตั้งค่า Payout</p>
                {[
                  ["Auto-payout schedule", "ทุกวันที่ 1 และ 16"],
                  ["Minimum payout",       "฿500"],
                  ["Platform fee",         "2% per transaction"],
                  ["Next payout date",     "Apr 1, 2026"],
                ].map(([l,v]) => (
                  <div key={l} className="flex items-center justify-between py-1 border-b border-neutral-50 last:border-0">
                    <span className="text-xs text-neutral-500">{l}</span>
                    <span className="text-xs font-black text-neutral-800">{v}</span>
                  </div>
                ))}
              </div>

              {/* Projected growth */}
              <div className="bg-gradient-to-br from-purple-50 to-violet-50 border border-purple-200 rounded-xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center shrink-0">
                  <Ic n="trending" s={20} c="text-white" />
                </div>
                <div>
                  <p className="text-xs font-black text-purple-700 uppercase tracking-widest">Projected Growth</p>
                  <p className="text-2xl font-black text-purple-900">+18.4%</p>
                  <p className="text-[10px] text-purple-600">Next quarter estimate</p>
                </div>
              </div>
            </div>
          )}

          {/* ── SHOP INFO TAB ── */}
          {activeTab === "shop" && (
            <div className="p-5 space-y-4">
              <div className="bg-neutral-50 border border-neutral-100 rounded-xl overflow-hidden">
                <div className="flex items-center justify-between px-4 pt-4 pb-2">
                  <p className="text-xs font-black text-neutral-500 uppercase tracking-widest">ข้อมูลร้านค้า</p>
                  {!editMode
                    ? <button onClick={() => { setEditForm({...profile}); setEditMode(true); }}
                        className={`flex items-center gap-1.5 text-xs font-bold ${accentText}`}>
                        <Ic n="pencil" s={13} /> แก้ไข
                      </button>
                    : <div className="flex gap-2">
                        <button onClick={() => setEditMode(false)} className="text-xs font-bold text-neutral-400">ยกเลิก</button>
                        <button onClick={handleSave} className="text-xs font-black text-white bg-purple-600 px-3 py-1 rounded-lg">บันทึก</button>
                      </div>
                  }
                </div>
                <div className="px-4 pb-4 space-y-3">
                  {[
                    { key:"shop",  label:"ชื่อร้านค้า",  type:"text" },
                    { key:"name",  label:"ชื่อ-นามสกุล", type:"text" },
                    { key:"email", label:"อีเมล",         type:"email"},
                    { key:"phone", label:"เบอร์โทร",      type:"tel"  },
                    { key:"lineId",label:"Line ID",        type:"text" },
                    { key:"desc",  label:"คำอธิบายร้าน",  type:"text" },
                  ].map(f => (
                    <div key={f.key}>
                      <p className="text-[10px] text-neutral-400 font-bold mb-1">{f.label}</p>
                      {editMode
                        ? <input type={f.type} value={editForm[f.key]}
                            onChange={e => setEditForm(p => ({...p,[f.key]:e.target.value}))}
                            className="w-full px-3 py-2 border-2 border-neutral-200 focus:border-purple-400 rounded-lg text-sm font-bold outline-none transition-all" />
                        : <p className="text-sm font-bold text-neutral-800">{profile[f.key]}</p>
                      }
                    </div>
                  ))}
                  <div>
                    <p className="text-[10px] text-neutral-400 font-bold mb-1">Seller Tier</p>
                    <p className="text-sm font-bold text-neutral-800">Gold Seller · สมัครเมื่อ January 2022</p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

function UserProfilePanel({ onClose, isSeller, purchaseHistory, reservations, setReservations }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [editMode, setEditMode] = useState(false);
  const [profile, setProfile] = useState({
    name: "Somchai Thananon", email: "somchai.t@email.com",
    phone: "+66 81 234 5678", lineId: "@somchai_t",
  });
  const [editForm, setEditForm] = useState({ ...profile });
  const [cancelConfirmId, setCancelConfirmId] = useState(null);
  const [savedToast, setSavedToast] = useState(false);

  if (isSeller) return <SellerProfilePanel onClose={onClose} />;

  const statusStyle = {
    pending: "bg-amber-50 text-amber-600 border border-amber-200",
    matched: "bg-green-50 text-green-600 border border-green-200",
    expired: "bg-neutral-100 text-neutral-400 border border-neutral-200",
  };
  const statusLabel = { pending: "⏳ รอจับคู่", matched: "✓ จับคู่แล้ว", expired: "หมดอายุ" };

  function handleSaveProfile() {
    setProfile({ ...editForm });
    setEditMode(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  function handleCancelReservation(id) {
    setReservations(rs => rs.filter(r => r.id !== id));
    setCancelConfirmId(null);
  }

  const accentBg = isSeller ? "bg-gradient-to-r from-purple-600 to-purple-700" : "bg-gradient-to-r from-red-600 to-red-700";
  const accentText = isSeller ? "text-purple-600" : "text-red-600";
  const accentBorder = isSeller ? "border-purple-600" : "border-red-600";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md h-full flex flex-col shadow-2xl overflow-hidden">

        {/* Toast */}
        {savedToast && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-green-600 text-white px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 shadow-lg">
            <Ic n="check" s={14} /> บันทึกข้อมูลสำเร็จ
          </div>
        )}

        {/* Header */}
        <div className={`p-5 text-white flex items-center justify-between ${accentBg}`}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl">👤</div>
            <div>
              <p className="font-black text-lg">{profile.name.split(" ")[0]} {profile.name.split(" ")[1]?.[0]}.</p>
              <div className="flex items-center gap-2">
                <span className="bg-yellow-400 text-yellow-900 text-[9px] font-black px-2 py-0.5 rounded-full">⭐ GOLD</span>
                <span className="text-white/60 text-xs">{isSeller ? "Seller" : "Member"} · Jan 2025</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center">
            <Ic n="x" s={16} c="text-white" />
          </button>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-3 border-b border-neutral-100">
          {[["147", "ซื้อทั้งหมด"], ["฿42,500", "ชนะรวม"], ["+136%", "ROI"]].map(([v, l]) => (
            <div key={l} className="py-3 text-center border-r border-neutral-100 last:border-r-0">
              <p className="text-base font-black text-neutral-900">{v}</p>
              <p className="text-[10px] text-neutral-400 font-bold">{l}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-neutral-100">
          {[["overview", "ภาพรวม"], ["reservations", "การจอง"], ["history", "ประวัติซื้อ"]].map(([id, label]) => (
            <button key={id} onClick={() => { setActiveTab(id); setEditMode(false); }}
              className={`flex-1 py-3 text-xs font-black transition-all border-b-2 ${activeTab === id ? `${accentBorder} ${accentText}` : "border-transparent text-neutral-400 hover:text-neutral-600"}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">

          {/* ── OVERVIEW TAB ── */}
          {activeTab === "overview" && (
            <div className="p-5 space-y-4">
              {/* Quick stats */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "การจองที่รอ", value: reservations.filter(r => r.status === "pending").length, icon: "star", color: "text-amber-600", bg: "bg-amber-50" },
                  { label: "จับคู่แล้ว", value: reservations.filter(r => r.status === "matched").length, icon: "check", color: "text-green-600", bg: "bg-green-50" },
                  { label: "ตั๋วในตะกร้า", value: 3, icon: "cart", color: "text-blue-600", bg: "bg-blue-50" },
                  { label: "Auto-Renew", value: reservations.filter(r => r.autoRenew).length, icon: "repeat", color: "text-purple-600", bg: "bg-purple-50" },
                ].map(c => (
                  <div key={c.label} className="bg-white border border-neutral-200 rounded-xl p-4 flex items-center gap-3">
                    <div className={`w-9 h-9 ${c.bg} rounded-lg flex items-center justify-center`}><Ic n={c.icon} s={18} c={c.color} /></div>
                    <div><p className="text-xl font-black">{c.value}</p><p className="text-[10px] text-neutral-500 font-bold">{c.label}</p></div>
                  </div>
                ))}
              </div>

              {/* Latest reservations */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-black text-neutral-500 uppercase tracking-widest">การจองล่าสุด</p>
                  <button onClick={() => setActiveTab("reservations")} className={`text-xs font-bold ${accentText}`}>ดูทั้งหมด →</button>
                </div>
                {reservations.filter(r => r.status === "pending").slice(0, 2).map(r => (
                  <div key={r.id} className="flex items-center gap-3 p-3 bg-neutral-50 rounded-xl mb-2 border border-neutral-100">
                    <div className="flex gap-0.5">
                      {r.pattern.split("").map((ch, i) => (
                        <span key={i} className={`w-6 h-6 rounded text-xs font-black font-mono flex items-center justify-center ${ch !== "?" ? "bg-purple-600 text-white" : "bg-neutral-200 text-neutral-400"}`}>{ch}</span>
                      ))}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-neutral-700 truncate">{r.draw}</p>
                      <p className="text-[10px] text-neutral-400">{r.qty} ใบ{r.autoRenew ? " · Auto-Renew" : ""}</p>
                    </div>
                    <span className={`text-[9px] font-black px-2 py-1 rounded-lg ${statusStyle[r.status]}`}>{statusLabel[r.status]}</span>
                  </div>
                ))}
                {reservations.filter(r => r.status === "pending").length === 0 && (
                  <p className="text-xs text-neutral-400 text-center py-4">ไม่มีการจองที่รอดำเนินการ</p>
                )}
              </div>

              {/* Profile info / edit */}
              <div className="bg-neutral-50 rounded-xl border border-neutral-100 overflow-hidden">
                <div className="flex items-center justify-between px-4 pt-4 pb-2">
                  <p className="text-xs font-black text-neutral-500 uppercase tracking-widest">ข้อมูลบัญชี</p>
                  {!editMode
                    ? <button onClick={() => { setEditForm({ ...profile }); setEditMode(true); }}
                        className={`flex items-center gap-1.5 text-xs font-bold ${accentText} hover:opacity-70`}>
                        <Ic n="eye" s={13} /> แก้ไข
                      </button>
                    : <div className="flex gap-2">
                        <button onClick={() => setEditMode(false)} className="text-xs font-bold text-neutral-400 hover:text-neutral-600">ยกเลิก</button>
                        <button onClick={handleSaveProfile} className="text-xs font-black text-white bg-green-600 hover:bg-green-700 px-3 py-1 rounded-lg">บันทึก</button>
                      </div>
                  }
                </div>

                <div className="px-4 pb-4 space-y-3">
                  {[
                    { key: "name",  label: "ชื่อ-นามสกุล", type: "text" },
                    { key: "email", label: "อีเมล",        type: "email" },
                    { key: "phone", label: "เบอร์โทร",     type: "tel" },
                    { key: "lineId",label: "Line ID",      type: "text" },
                  ].map(f => (
                    <div key={f.key}>
                      <p className="text-[10px] text-neutral-400 font-bold mb-1">{f.label}</p>
                      {editMode
                        ? <input
                            type={f.type}
                            value={editForm[f.key]}
                            onChange={e => setEditForm(p => ({ ...p, [f.key]: e.target.value }))}
                            className="w-full px-3 py-2 border-2 border-neutral-200 focus:border-red-400 rounded-lg text-sm font-bold outline-none transition-all"
                          />
                        : <p className="text-sm font-bold text-neutral-800">{profile[f.key]}</p>
                      }
                    </div>
                  ))}
                  {/* Non-editable */}
                  <div>
                    <p className="text-[10px] text-neutral-400 font-bold mb-1">ระดับสมาชิก</p>
                    <p className="text-sm font-bold text-neutral-800">Gold Tier · สมัครเมื่อ January 2025</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── RESERVATIONS TAB ── */}
          {activeTab === "reservations" && (
            <div className="p-5 space-y-3">
              <p className="text-xs font-black text-neutral-500 uppercase tracking-widest">การจองทั้งหมด ({reservations.length})</p>
              {reservations.length === 0 && (
                <div className="text-center py-10 text-neutral-400">
                  <Ic n="star" s={32} c="text-neutral-200 mx-auto mb-3" />
                  <p className="font-bold text-sm">ยังไม่มีการจอง</p>
                </div>
              )}
              {reservations.map(r => (
                <div key={r.id} className="bg-white border border-neutral-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1">
                      {r.pattern.split("").map((ch, i) => (
                        <span key={i} className={`w-8 h-8 rounded-lg text-sm font-black font-mono flex items-center justify-center border ${ch !== "?" ? "bg-purple-600 border-purple-600 text-white" : "bg-neutral-100 border-neutral-200 text-neutral-400"}`}>{ch}</span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      {r.fromFavId && <span className="text-[9px] font-black bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-full flex items-center gap-1"><Ic n="heart" s={8} /> {r.favName || "Auto-Play"}</span>}
                      <span className={`text-[9px] font-black px-2.5 py-1 rounded-full ${statusStyle[r.status]}`}>{statusLabel[r.status]}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[10px]">
                    <div><p className="text-neutral-400 font-bold mb-0.5">งวด</p><p className="font-black text-neutral-700 leading-tight">{r.draw.replace("งวดที่ ", "")}</p></div>
                    <div><p className="text-neutral-400 font-bold mb-0.5">จำนวน</p><p className="font-black text-neutral-700">{r.qty} ใบ · ฿{r.qty * 80}</p></div>
                    <div><p className="text-neutral-400 font-bold mb-0.5">Auto-Renew</p><p className={`font-black ${r.autoRenew ? "text-purple-600" : "text-neutral-400"}`}>{r.autoRenew ? "✓ เปิด" : "ปิด"}</p></div>
                  </div>

                  {/* Payment status row */}
                  {r.depositPaid !== undefined && (
                    <div className={`rounded-lg p-2.5 flex items-center justify-between ${
                      r.paymentStatus === "completed" ? "bg-green-50 border border-green-200" :
                      r.paymentStatus === "awaiting_payment" ? "bg-red-50 border border-red-200" :
                      "bg-amber-50 border border-amber-200"
                    }`}>
                      <div className="flex items-center gap-2">
                        <Ic n={r.paymentStatus === "completed" ? "check" : r.paymentStatus === "awaiting_payment" ? "zap" : "dollar"} s={14}
                          c={r.paymentStatus === "completed" ? "text-green-600" : r.paymentStatus === "awaiting_payment" ? "text-red-600" : "text-amber-600"} />
                        <div>
                          <p className={`text-[10px] font-black ${r.paymentStatus === "completed" ? "text-green-700" : r.paymentStatus === "awaiting_payment" ? "text-red-700" : "text-amber-700"}`}>
                            {r.paymentStatus === "completed" ? "ชำระครบแล้ว" : r.paymentStatus === "awaiting_payment" ? "⚠️ รอชำระส่วนที่เหลือ ภายใน 24 ชม." : "มัดจำแล้ว"}
                          </p>
                          <p className="text-[9px] text-neutral-500">
                            มัดจำ ฿{r.depositPaid} {r.paymentStatus !== "completed" && `· ค้างจ่าย ฿${r.remainingAmount}`}
                          </p>
                        </div>
                      </div>
                      {r.paymentStatus === "awaiting_payment" && (
                        <button
                          onClick={() => setReservations(rs => rs.map(x => x.id === r.id ? { ...x, paymentStatus: "completed" } : x))}
                          className="text-[10px] font-black text-white bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg transition-all">
                          ชำระ ฿{r.remainingAmount}
                        </button>
                      )}
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2 border-t border-neutral-100">
                    <p className="text-[10px] text-neutral-400">จองเมื่อ {r.created}</p>
                    {r.status === "pending" && (
                      cancelConfirmId === r.id
                        ? <div className="flex items-center gap-2">
                            <span className="text-[10px] text-neutral-500 font-bold">ยืนยันยกเลิก?</span>
                            <button onClick={() => handleCancelReservation(r.id)}
                              className="text-[10px] font-black text-white bg-red-500 hover:bg-red-600 px-2.5 py-1 rounded-lg transition-all">
                              ยืนยัน
                            </button>
                            <button onClick={() => setCancelConfirmId(null)}
                              className="text-[10px] font-bold text-neutral-400 hover:text-neutral-600 px-2 py-1 rounded-lg border border-neutral-200 transition-all">
                              ไม่
                            </button>
                          </div>
                        : <button
                            onClick={() => setCancelConfirmId(r.id)}
                            className="text-[10px] font-bold text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-all">
                            ยกเลิกการจอง
                          </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── HISTORY TAB ── */}
          {activeTab === "history" && (
            <div className="p-5 space-y-3">
              <p className="text-xs font-black text-neutral-500 uppercase tracking-widest">ประวัติการซื้อ ({purchaseHistory.length} รายการ)</p>
              {purchaseHistory.length === 0 && (
                <div className="text-center py-10 text-neutral-400">
                  <Ic n="ticket" s={32} c="text-neutral-200 mx-auto mb-3" />
                  <p className="font-bold text-sm">ยังไม่มีประวัติการซื้อ</p>
                </div>
              )}
              {purchaseHistory.map((p, i) => (
                <div key={i} className="bg-white border border-neutral-200 rounded-xl p-4 flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    p.result === "won" ? "bg-green-100" : p.result === "pending" ? "bg-amber-100" : "bg-neutral-100"
                  }`}>
                    <Ic n={p.result === "won" ? "trophy" : p.result === "pending" ? "calendar" : "ticket"} s={20}
                      c={p.result === "won" ? "text-green-600" : p.result === "pending" ? "text-amber-600" : "text-neutral-400"} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-black font-mono text-base text-neutral-900">{p.number}</p>
                    <p className="text-[10px] text-neutral-400">{p.draw} · {p.date}</p>
                  </div>
                  <div className="text-right shrink-0">
                    {p.result === "won"
                      ? <p className="text-sm font-black text-green-600">{p.prize}</p>
                      : p.result === "pending"
                        ? <span className="text-[10px] font-black bg-amber-50 text-amber-600 border border-amber-200 px-2 py-1 rounded-lg">⏳ รอผล</span>
                        : <p className="text-sm font-black text-neutral-300">ไม่ถูก</p>
                    }
                    <p className="text-[10px] text-neutral-400 mt-0.5">ซื้อ ฿{p.price}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── NOTIFICATION BELL COMPONENT ──
function NotifBell({ notifications, setNotifications }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    function handle(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  const unread = notifications.filter(n => !n.read).length;
  const ICON_MAP = {
    reservation: { ic:"check",    bg:"bg-green-100",  c:"text-green-600"  },
    result:      { ic:"trophy",   bg:"bg-yellow-100", c:"text-yellow-600" },
    hotNumber:   { ic:"flame",    bg:"bg-red-100",    c:"text-red-600"    },
    nextDraw:    { ic:"calendar", bg:"bg-blue-100",   c:"text-blue-600"   },
  };

  return (
    <div ref={ref} className="relative">
      {/* Bell button */}
      <button onClick={() => setOpen(v => !v)}
        className="relative w-10 h-10 flex items-center justify-center bg-white border border-neutral-200 hover:bg-neutral-50 rounded-xl transition-all shadow-sm">
        <Ic n="bell" s={18} c="text-neutral-700" />
        {unread > 0 && (
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-[9px] font-black text-white">
            {unread}
          </div>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-neutral-200 z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100">
            <div className="flex items-center gap-2">
              <Ic n="bell" s={16} c="text-neutral-700" />
              <p className="font-black text-sm text-neutral-800">การแจ้งเตือน</p>
              {unread > 0 && (
                <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">{unread} ใหม่</span>
              )}
            </div>
            <button
              onClick={() => setNotifications(ns => ns.map(n => ({ ...n, read: true })))}
              className="text-[10px] font-bold text-red-500 hover:text-red-700 transition-colors">
              อ่านทั้งหมด
            </button>
          </div>

          {/* List */}
          <div className="max-h-96 overflow-y-auto divide-y divide-neutral-50">
            {notifications.length === 0 && (
              <div className="p-8 text-center text-neutral-400">
                <Ic n="bell" s={32} c="text-neutral-200 mx-auto mb-2" />
                <p className="text-sm font-bold">ไม่มีการแจ้งเตือน</p>
              </div>
            )}
            {notifications.map(n => {
              const style = ICON_MAP[n.type] || { ic:"zap", bg:"bg-neutral-100", c:"text-neutral-500" };
              return (
                <div key={n.id}
                  onClick={() => setNotifications(ns => ns.map(x => x.id === n.id ? { ...x, read: true } : x))}
                  className={`flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-neutral-50 transition-colors ${!n.read ? "bg-red-50/40" : ""}`}>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${style.bg}`}>
                    <Ic n={style.ic} s={16} c={style.c} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-xs font-black leading-tight ${!n.read ? "text-neutral-900" : "text-neutral-600"}`}>{n.title}</p>
                      {!n.read && <div className="w-2 h-2 bg-red-500 rounded-full shrink-0 mt-1" />}
                    </div>
                    <p className="text-[10px] text-neutral-500 mt-0.5 leading-snug line-clamp-2">{n.body}</p>
                    <p className="text-[9px] text-neutral-400 mt-1 font-bold">{n.time}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-neutral-100 bg-neutral-50">
            <button
              onClick={() => setNotifications([])}
              className="w-full text-[10px] font-bold text-neutral-400 hover:text-neutral-600 transition-colors">
              ล้างการแจ้งเตือนทั้งหมด
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── LANDING PAGE ──
function LandingPage({ onLogin }) {
  const [mode, setMode]       = useState("select"); // select | member | seller
  const [email, setEmail]     = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const DEMO = {
    member: { email: "member@lottophy.com", password: "password123" },
    seller: { email: "seller@lottophy.com", password: "password123" },
  };

  // ฟังก์ชันใหม่ที่เชื่อมกับ Supabase
  async function handleAuth(role, isSignUp) {
    if (!email || !password) {
      setError("กรุณากรอกอีเมลและรหัสผ่าน");
      return;
    }
    setError("");
    setLoading(true);
    try {
      if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({ email, password });
        if (signUpError) throw signUpError;
        alert("🎉 สมัครสมาชิกสำเร็จ! กรุณากดปุ่มเข้าสู่ระบบอีกครั้งเพื่อเริ่มต้นใช้งาน");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        onLogin(role); // ล็อกอินสำเร็จ เข้าสู่แอปหลัก
      }
    } catch (err) {
      setError(err.message === "Invalid login credentials" ? "อีเมลหรือรหัสผ่านไม่ถูกต้อง" : err.message);
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(role) {
    setEmail(DEMO[role].email);
    setPassword(DEMO[role].password);
    setError("");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 flex flex-col">
      {/* ── Hero header (เหมือนเดิม) ── */}
      <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-500 text-white py-12 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="absolute font-mono font-black text-white text-2xl opacity-30" style={{ left: `${(i * 17) % 100}%`, top: `${(i * 23) % 100}%` }}>
              {["1","6","3","8","8","8","4","2","8","6"][i % 10]}
            </div>
          ))}
        </div>
        <div className="relative z-10 max-w-lg mx-auto">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-lg"><span className="text-3xl">🎰</span></div>
            <div className="text-left">
              <h1 className="text-3xl font-black tracking-tight">LottoPhy</h1>
              <p className="text-red-200 text-sm font-bold">Thai Lottery Platform</p>
            </div>
          </div>
          <p className="text-red-100 text-sm leading-relaxed">แพลตฟอร์มซื้อ-ขายหวยไทยอัจฉริยะ พร้อม AI วิเคราะห์เลข และระบบจองอัตโนมัติ</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-neutral-100 overflow-hidden">
          {/* Select Mode */}
          {mode === "select" && (
            <div className="p-8">
              <h2 className="text-2xl font-black text-neutral-900 text-center mb-2">เข้าสู่ระบบ</h2>
              <p className="text-sm text-neutral-500 text-center mb-8">เลือกประเภทบัญชีของคุณ</p>
              <div className="grid grid-cols-2 gap-4">
                <button onClick={() => { setMode("member"); setEmail(""); setPassword(""); setError(""); }} className="group flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-neutral-200 hover:border-red-400 hover:bg-red-50 transition-all">
                  <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-200 group-hover:scale-105 transition-transform"><span className="text-3xl">🎟️</span></div>
                  <div className="text-center"><p className="font-black text-neutral-900 text-sm">Member</p><p className="text-[10px] text-neutral-500 mt-0.5">ซื้อล็อตเตอรี่</p></div>
                </button>
                <button onClick={() => { setMode("seller"); setEmail(""); setPassword(""); setError(""); }} className="group flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-neutral-200 hover:border-purple-400 hover:bg-purple-50 transition-all">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-200 group-hover:scale-105 transition-transform"><span className="text-3xl">🏪</span></div>
                  <div className="text-center"><p className="font-black text-neutral-900 text-sm">Seller</p><p className="text-[10px] text-neutral-500 mt-0.5">จัดการร้านค้า</p></div>
                </button>
              </div>
              {/* Features */}
              <div className="mt-8 space-y-2.5">
                {[ { icon:"🤖", text:"AI วิเคราะห์เลขเด็ดจากหลายแหล่ง" }, { icon:"🔔", text:"แจ้งเตือนผลรางวัลและ Hot Numbers" }, { icon:"📊", text:"วิเคราะห์สถิติส่วนตัว Personal Insights" } ].map((f, i) => (
                  <div key={i} className="flex items-center gap-3 bg-neutral-50 rounded-xl p-3"><span className="text-lg">{f.icon}</span><p className="text-xs font-bold text-neutral-700">{f.text}</p></div>
                ))}
              </div>
            </div>
          )}

          {/* Login Form */}
          {(mode === "member" || mode === "seller") && (() => {
            const isSell = mode === "seller";
            const accent = isSell ? "from-purple-600 to-purple-700" : "from-red-600 to-red-700";
            const border = isSell ? "border-purple-400 focus:border-purple-500" : "border-red-300 focus:border-red-500";
            const btn    = isSell ? "bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 shadow-purple-200" : "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 shadow-red-200";
            return (
              <>
                <div className={`bg-gradient-to-r ${accent} p-6 text-white`}>
                  <button onClick={() => setMode("select")} className="flex items-center gap-1.5 text-white/70 hover:text-white text-xs font-bold mb-4 transition-colors"><Ic n="chevL" s={14} /> กลับ</button>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl">{isSell ? "🏪" : "🎟️"}</div>
                    <div><h2 className="text-xl font-black">{isSell ? "Seller Login" : "Member Login"}</h2><p className="text-white/70 text-xs">{isSell ? "จัดการสต็อกและรายได้" : "ซื้อ จอง และติดตามผล"}</p></div>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <button onClick={() => fillDemo(mode)} className={`w-full flex items-center gap-2 p-3 rounded-xl border-2 border-dashed ${isSell ? "border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100" : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"} transition-all`}>
                    <Ic n="zap" s={14} />
                    <div className="text-left flex-1"><p className="text-xs font-black">กดเพื่อทดสอบบัญชี Demo</p><p className="text-[10px] opacity-70">{DEMO[mode].email}</p></div>
                    <Ic n="chevR" s={12} />
                  </button>

                  <div>
                    <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">อีเมล</p>
                    <input type="email" value={email} onChange={e => { setEmail(e.target.value); setError(""); }} placeholder="your@email.com" className={`w-full px-4 py-3 border-2 ${border} rounded-xl text-sm font-bold outline-none transition-all`} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">รหัสผ่าน</p>
                    <input type="password" value={password} onChange={e => { setPassword(e.target.value); setError(""); }} placeholder="••••••••" onKeyDown={e => e.key === "Enter" && handleAuth(mode, false)} className={`w-full px-4 py-3 border-2 ${border} rounded-xl text-sm font-bold outline-none transition-all`} />
                  </div>

                  {error && (
                    <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3">
                      <Ic n="info" s={14} c="text-red-500 shrink-0 mt-0.5" />
                      <p className="text-xs text-red-700 font-bold">{error}</p>
                    </div>
                  )}

                  <button onClick={() => handleAuth(mode, false)} disabled={loading} className={`w-full py-3.5 rounded-xl font-black text-white text-sm shadow-lg transition-all ${btn} ${loading ? "opacity-70 cursor-not-allowed" : ""}`}>
                    {loading ? "กำลังโหลด..." : `เข้าสู่ระบบ ${isSell ? "Seller" : "Member"}`}
                  </button>

                  <p className="text-center text-[10px] text-neutral-400 mt-4">
                    ยังไม่มีบัญชี? <button onClick={() => handleAuth(mode, true)} disabled={loading} className={`font-black hover:underline ml-1 ${isSell ? "text-purple-600" : "text-red-600"}`}>คลิกเพื่อสมัครสมาชิก</button>
                  </p>
                </div>
              </>
            );
          })()}
        </div>
      </div>
      <div className="text-center pb-6 text-[10px] text-neutral-400 font-bold">LottoPhy © 2026 · Thai Lottery Platform</div>
    </div>
  );
}

// ── MAIN APP ──
export default function LottoPhy() {
  const [session, setSession] = useState(null);
  const [userRole, setUserRole] = useState("member");
  const [activePage, setActivePage] = useState("marketplace");
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showProfile, setShowProfile] = useState(false);

  // Supabase Auth Listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setActivePage("marketplace"); // รีเซ็ตหน้ากลับไปเริ่มต้น
  };

  const [notifications, setNotifications] = useState([
    { id:1, type:"reservation", read:false, time:"2 นาทีที่แล้ว",  title:"จองสำเร็จ! 🎉",              body:"จองเลข ??42?? งวด 1 เม.ย. 2569 เรียบร้อยแล้ว ชำระมัดจำ ฿40 แล้ว" },
    { id:2, type:"result",      read:false, time:"1 ชั่วโมงที่แล้ว", title:"ผลรางวัลงวด 16 มี.ค. 2569",  body:"เลข 428604 — ถูกรางวัล 2 ตัวท้าย ฿2,000 🏆 ยินดีด้วย!" },
    { id:3, type:"result",      read:false, time:"1 ชั่วโมงที่แล้ว", title:"ผลรางวัลงวด 16 มี.ค. 2569",  body:"เลข 112233 — ไม่ถูกรางวัล 😢 ลองใหม่งวดหน้านะ" },
    { id:4, type:"hotNumber",   read:true,  time:"3 ชั่วโมงที่แล้ว", title:"🔥 Hot Number Alert",         body:"เลข 888888 กำลังเป็นที่นิยม match score 96% — มีเหลือแค่ 3 ใบ!" },
    { id:5, type:"nextDraw",    read:true,  time:"6 ชั่วโมงที่แล้ว", title:"⏰ งวดถัดไปใกล้มาแล้ว",      body:"งวดที่ 1 เมษายน 2569 อีก 13 วัน อย่าลืมซื้อหวยก่อนหมดเขต!" },
    { id:6, type:"hotNumber",   read:true,  time:"1 วันที่แล้ว",     title:"🔥 Hot Number Alert",         body:"เลข 159231 trending จาก Ai Mae Nam Nueng ราคา ฿80" },
  ]);

  // ── Shared state: favs + reservations เชื่อมกัน ──
  const [favs, setFavs] = useState(FAVORITES);
  const [reservations, setReservations] = useState([
    { id: 1, pattern: "??42??", locked:[2,3], draw:"งวดที่ 1 เมษายน 2026", qty:2, autoRenew:true,  status:"pending",  created:"Mar 19, 2026", fromFavId: null },
    { id: 2, pattern: "1????5", locked:[0,5], draw:"งวดที่ 1 เมษายน 2026", qty:1, autoRenew:false, status:"pending",  created:"Mar 18, 2026", fromFavId: null },
    { id: 3, pattern: "888???", locked:[0,1,2], draw:"งวดที่ 16 มีนาคม 2026", qty:3, autoRenew:false, status:"matched", created:"Mar 10, 2026", fromFavId: null },
    { id: 4, pattern: "??????", locked:[], draw:"งวดที่ 1 มีนาคม 2026", qty:1, autoRenew:false, status:"expired", created:"Feb 28, 2026", fromFavId: null },
  ]);

  // เมื่อ toggle Auto-Play ใน favs → sync reservation
  function toggleFavAutoPlay(id, favItem = null) {
    setFavs(prev => {
      const fav = favItem || prev.find(f => f.id === id);
      if (!fav) return prev;
      const newVal = favItem ? fav.autoPlay : !fav.autoPlay;
      if (newVal) {
        const alreadyExists = reservations.some(r => r.fromFavId === id && r.status === "pending");
        if (!alreadyExists) {
          const today = new Date().toLocaleDateString("en-US", { month:"short", day:"2-digit", year:"numeric" });
          const nums = fav.numbers || [];
          const pattern = nums[0]
            ? (nums[0].length === 6 ? nums[0] : nums.join("").padEnd(6,"?").slice(0,6))
            : "??????";
          setReservations(rs => [...rs, {
            id: Date.now() + Math.random(),
            pattern,
            locked: [],
            draw: "งวดที่ 1 เมษายน 2026",
            qty: 1,
            autoRenew: true,
            status: "pending",
            created: today,
            fromFavId: id,
            favName: fav.name,
          }]);
        }
      } else {
        setReservations(rs => rs.filter(r => !(r.fromFavId === id && r.status === "pending")));
      }
      if (favItem) return prev; // new item already added with correct autoPlay
      return prev.map(f => f.id === id ? { ...f, autoPlay: newVal } : f);
    });
  }
  const [purchaseHistory, setPurchaseHistory] = useState([
    { number: "428604", date: "Mar 16, 2026", draw: "Period 6", price: 80, result: "won", prize: "฿2,000" },
    { number: "112233", date: "Mar 01, 2026", draw: "Period 5", price: 80, result: "lost", prize: "-" },
    { number: "382910", date: "Feb 16, 2026", draw: "Period 4", price: 80, result: "lost", prize: "-" },
    { number: "159231", date: "Feb 01, 2026", draw: "Period 3", price: 80, result: "won", prize: "฿4,000" },
  ]);

  function addToCart(number, price, type) { setCart(c => [...c, { number, price, type }]); }
  function removeFromCart(i) { setCart(c => c.filter((_, j) => j !== i)); }
  function onCheckoutSuccess(items) {
    const today = new Date();
    const dateStr = today.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
    const newItems = items.map(item => ({
      number: String(item.number).slice(0, 6),
      date: dateStr,
      draw: "Period 6",
      price: item.price,
      result: "pending",
      prize: "-",
      type: item.type,
    }));
    setPurchaseHistory(h => [...newItems, ...h]);
    setCart([]);
    setShowCart(false);
  }

  function onConfirmReservation({ pattern, draw, qty, autoRenew, depositPaid, remainingAmount }) {
    const today = new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
    setReservations(rs => [{
      id: Date.now(),
      pattern,
      locked: [],
      draw,
      qty,
      autoRenew,
      status: "pending",
      created: today,
      fromFavId: null,
      depositPaid: depositPaid || qty * 20,
      remainingAmount: remainingAmount || qty * 60,
      paymentStatus: "deposit_paid",
    }, ...rs]);
    setNotifications(ns => [{
      id: Date.now(),
      type: "reservation",
      read: false,
      time: "เมื่อกี้",
      title: "จองสำเร็จ! 🎉",
      body: `จองเลข ${pattern} ${draw} จำนวน ${qty} ใบ ชำระมัดจำ ฿${depositPaid || qty * 20} แล้ว`,
    }, ...ns]);
  }
  const cartCount = cart.reduce((s, item) => s + String(item.number).split(",").filter(x => x.trim()).length, 0);

  const isSeller = userRole === "seller";

  // ── Landing / Login ──
 // ── Landing / Login ──
  // ถ้ายังไม่มี session (ยังไม่ล็อกอิน) ให้โชว์หน้า LandingPage
  if (!session) {
    return <LandingPage onLogin={(role) => { 
      setUserRole(role); 
      setActivePage(role === "seller" ? "inventory" : "marketplace"); 
    }} />;
  }
  // โค้ดด้านล่างนี้จะรันเมื่อล็อกอินสำเร็จแล้ว
  const navItems = isSeller ? SELLER_NAV : BUYER_NAV;

  const accent = isSeller ? "bg-purple-500" : "bg-red-500";
  const activeClass = isSeller ? "bg-purple-50 text-purple-600" : "bg-red-50 text-red-600";
  const activeIcon = isSeller ? "text-purple-600" : "text-red-600";

  const memberPages = new Set(["marketplace", "social", "history", "insights"]);
  const sellerPages = new Set(["inventory", "financial", "seller_ai", "customers"]);
  function getCurrentPage() {
    if (isSeller && memberPages.has(activePage)) return "inventory";
    if (!isSeller && sellerPages.has(activePage)) return "marketplace";
    return activePage;
  }
  const currentPage = getCurrentPage();
  const allNav = [...BUYER_NAV, ...SELLER_NAV];
  const currentNav = allNav.find(n => n.id === currentPage);

  function renderPage() {
    switch (currentPage) {
      case "marketplace": return <PageMarketplace addToCart={addToCart} role={userRole} onConfirmReservation={onConfirmReservation} />;
      case "social": return <PageSocial addToCart={addToCart} cart={cart} />;
      case "history": return <PageHistory />;
      case "insights": return <PageInsights favs={favs} setFavs={setFavs} toggleFavAutoPlay={toggleFavAutoPlay} />;
      case "inventory": return <PageInventory />;
      case "financial": return <PageFinancial />;
      case "seller_ai": return <PageSellerAI />;
      case "customers": return <PageCustomers />;
      default: return <PageMarketplace addToCart={addToCart} role={userRole} onConfirmReservation={onConfirmReservation} />;
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex text-sm">
      <aside className={`fixed inset-y-0 left-0 z-40 bg-white border-r border-neutral-200 flex flex-col transition-all duration-300 ${sidebarOpen ? "w-56" : "w-14"} shadow-sm`}>
        <div className={`p-3 border-b border-neutral-200 flex items-center ${sidebarOpen ? "gap-3" : "justify-center"}`}>
          <div className={`w-9 h-9 ${isSeller ? "bg-gradient-to-br from-purple-600 to-purple-700" : "bg-gradient-to-br from-red-600 to-red-700"} rounded-xl flex items-center justify-center shadow-lg flex-shrink-0`}><Ic n="ticket" s={18} c="text-white" /></div>
          {sidebarOpen && <div><span className="font-black text-xl text-neutral-900">Lotto</span><span className={`font-black text-xl ${isSeller ? "text-purple-600" : "text-red-600"}`}>Phy</span></div>}
        </div>
        <button onClick={() => setSidebarOpen(o => !o)} className="absolute -right-3 top-14 w-6 h-6 bg-white border border-neutral-200 rounded-full flex items-center justify-center shadow-sm hover:bg-neutral-50 z-10">
          <Ic n={sidebarOpen ? "chevL" : "chevR"} s={12} c="text-neutral-400" />
        </button>
        <div className="flex-1 overflow-y-auto p-2 pt-3">
          {navItems.map(nav => (
            <button key={nav.id} onClick={() => setActivePage(nav.id)} title={!sidebarOpen ? nav.label : undefined}
              className={`w-full flex items-center ${sidebarOpen ? "gap-3 px-3" : "justify-center"} py-2.5 rounded-xl mb-1 transition-all ${currentPage === nav.id ? activeClass : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900"}`}>
              <Ic n={nav.icon} s={20} c={`flex-shrink-0 ${currentPage === nav.id ? activeIcon : ""}`} />
              {sidebarOpen && <span className="text-sm font-bold truncate">{nav.label}</span>}
            </button>
          ))}
        </div>
        {sidebarOpen && (
          <div className="p-3 border-t border-neutral-200 space-y-2">
            <button
              onClick={() => setShowProfile(true)}
              className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg transition-all hover:opacity-80 ${isSeller ? "bg-purple-50 hover:bg-purple-100" : "bg-red-50 hover:bg-red-100"}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white ${isSeller ? "bg-purple-500" : "bg-red-500"}`}>{isSeller ? "S" : "M"}</div>
              <div className="flex-1 text-left">
                <p className="text-xs font-black">{isSeller ? "Seller" : "Member"}</p>
                <p className="text-[10px] text-neutral-400 uppercase tracking-widest">{userRole}</p>
              </div>
              <Ic n="chevR" s={14} c="text-neutral-400" />
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-neutral-500 hover:bg-red-50 hover:text-red-600 transition-all">
              <Ic n="logout" s={16} />
              <span className="text-xs font-bold">ออกจากระบบ</span>
            </button>
          </div>
        )}
        {!sidebarOpen && (
          <div className="p-3 border-t border-neutral-200 flex flex-col items-center gap-2">
            <button onClick={() => setShowProfile(true)} className={`w-9 h-9 rounded-xl flex items-center justify-center ${isSeller ? "bg-purple-100 hover:bg-purple-200" : "bg-red-100 hover:bg-red-200"} transition-all`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white ${isSeller ? "bg-purple-500" : "bg-red-500"}`}>{isSeller ? "S" : "M"}</div>
            </button>
            <button onClick={handleLogout} className="w-9 h-9 rounded-xl flex items-center justify-center text-neutral-400 hover:bg-red-50 hover:text-red-600 transition-all">
              <Ic n="logout" s={16} />
            </button>
          </div>
        )}
      </aside>

      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${sidebarOpen ? "ml-56" : "ml-14"}`}>
        <header className="bg-white border-b border-neutral-200 sticky top-0 z-30">
          <div className="px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-1.5 h-6 rounded-full ${accent}`} />
              <div><h1 className="font-black text-neutral-900 text-base">{currentNav ? currentNav.label : "LottoPhy"}</h1><p className="text-xs text-neutral-400">{isSeller ? "Seller Dashboard" : "Member Portal"}</p></div>
            </div>
            <div className="flex items-center gap-3">
              <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full ${isSeller ? "bg-purple-50" : "bg-red-50"}`}>
                <div className={`w-2 h-2 rounded-full ${isSeller ? "bg-purple-500" : "bg-green-500"}`} />
                <span className={`text-xs font-black uppercase tracking-widest ${isSeller ? "text-purple-600" : "text-green-600"}`}>{userRole}</span>
              </div>

              {/* ── Notification Bell ── */}
              <NotifBell
                notifications={notifications}
                setNotifications={setNotifications}
              />

              <button onClick={() => setShowCart(true)} className="relative flex items-center gap-2 bg-neutral-900 hover:bg-neutral-800 text-white px-4 py-2 rounded-xl font-black text-sm transition-all">
                <Ic n="cart" s={18} /><span className="hidden sm:inline">Cart</span>
                {cartCount > 0 && <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center text-[10px] font-black">{cartCount}</div>}
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
          {renderPage()}
        </main>
      </div>

      {showCart && <CartSidebar cart={cart} onRemove={removeFromCart} onClose={() => setShowCart(false)} onCheckoutSuccess={onCheckoutSuccess} />}
      {showProfile && <UserProfilePanel onClose={() => setShowProfile(false)} isSeller={isSeller} purchaseHistory={purchaseHistory} reservations={reservations} setReservations={setReservations} />}
    </div>
  );
}
