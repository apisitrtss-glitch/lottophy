import { useState, useEffect, useRef } from "react";
import { supabase } from "./supabaseClient";
import { PersonalInsights } from './PersonalInsights';
import { CustomerChannel } from './CustomerChannel';
import { ChurnRetentionPopup } from './ChurnRetentionPopup';

// ── CONSTANTS ──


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
];

const MOCK_RAW_STOCK = [
  { ticket_number: "428604", available: 15, velocity: "fast" },
  { ticket_number: "112233", available: 8,  velocity: "fast" },
  { ticket_number: "159231", available: 12, velocity: "fast" },
  { ticket_number: "923456", available: 10, velocity: "fast" },
  { ticket_number: "445566", available: 18, velocity: "medium" },
  { ticket_number: "778899", available: 25, velocity: "medium" },
  { ticket_number: "223344", available: 30, velocity: "medium" },
  { ticket_number: "667788", available: 32, velocity: "medium" },
  { ticket_number: "998877", available: 45, velocity: "slow" },
  { ticket_number: "556677", available: 52, velocity: "slow" },
  { ticket_number: "334455", available: 48, velocity: "slow" },
  { ticket_number: "887766", available: 60, velocity: "slow" },
  { ticket_number: "123123", available: 5,  velocity: "fast" },
  { ticket_number: "456456", available: 20, velocity: "medium" },
  { ticket_number: "789789", available: 80, velocity: "slow" },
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
  function getNext() {
    const now = new Date(), y = now.getFullYear(), m = now.getMonth();
    const d1 = new Date(y, m, 1, 15, 30), d16 = new Date(y, m, 16, 15, 30);
    return now < d1 ? d1 : now < d16 ? d16 : new Date(y, m + 1, 1, 15, 30);
  }
  const [t, setT] = useState(get());
  useEffect(() => { const id = setInterval(() => setT(get()), 1000); return () => clearInterval(id); }, []);
  const nextDate = getNext();
  const nextLabel = nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return { ...t, nextLabel };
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
      // 1. ดึงเฉพาะเลขที่มีสต็อก (stock > 0) จาก INVENTORY มาสร้างเป็น Array ใหม่
      const inStockTickets = INVENTORY.filter(item => item.stock > 0).map(item => item.number);
      
      // 2. กำหนดกลุ่มตัวเลขที่จะใช้สุ่ม (ดัก Fallback ไว้เผื่อกรณีที่สต็อกหมดเกลี้ยงแผง)
      const pool = inStockTickets.length > 0 ? inStockTickets : ALL_TICKETS;
      
      // 3. สุ่มตัวเลขจากกลุ่มที่มีในสต็อก
      setResult(pool[Math.floor(Math.random() * pool.length)]);
      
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
                    <Ic n="check" s={16} /> ยินดีด้วยได้เลขสุดเฮง — กดซื้อตอนนี้เลย !
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 mb-5">
                  <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2 rounded-xl text-sm font-black">
                    <Ic n="info" s={16} /> เสียดายจังหวยหมด กลับมาใหม่อีกครั้งนะ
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

function BuyAgainModal({ onClose, addToCart }) {
  const [successNum, setSuccessNum] = useState(null);
  const [purchases, setPurchases] = useState(null); // null = กำลังโหลด
  const [wins, setWins] = useState([]);

  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setPurchases([]); return; }

      const [{ data: purchasesData }, { data: winsData }] = await Promise.all([
        supabase.from('purchases').select('*').eq('user_id', user.id),
        supabase.from('winning_history').select('*').eq('user_id', user.id)
      ]);

      setPurchases(purchasesData ?? []);
      setWins(winsData ?? []);
    }
    fetchData();
  }, []);
  const isLoading = purchases === null || purchases === undefined;
  const purchaseList = purchases ?? [];
  const winList = wins ?? [];

// นับความถี่ของแต่ละ ticket_number และหา lastBought
const ticketMap = {};
purchaseList.forEach(p => {
  const key = String(p.ticket_number);
  if (!ticketMap[key]) {
    ticketMap[key] = { set: p.category, lastDate: p.purchase_date, price: Number(p.price), count: 0 };
  }
  ticketMap[key].count++;
  if (new Date(p.purchase_date) > new Date(ticketMap[key].lastDate)) {
    ticketMap[key].lastDate = p.purchase_date;
  }
});

// นับ wins ของแต่ละ ticket_number
const winMap = {};
winList.forEach(w => {
  const key = String(w.ticket_number);
  winMap[key] = (winMap[key] || 0) + 1;
});

// เรียงตามซื้อบ่อยสุด แสดงสูงสุด 5 รายการ
const repurchases = Object.entries(ticketMap)
  .sort((a, b) => b[1].count - a[1].count)
  .slice(0, 5)
  .map(([numbers, info]) => ({
    numbers,
    set: info.set,
    lastBought: new Date(info.lastDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    wins: winMap[numbers] || 0,
    price: info.price,
  }));

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center border border-red-100">
                <Ic n="cart" s={16} c="text-red-600" />
              </div>
              <h3 className="font-black text-base text-neutral-900">Buy Again — ซื้อซ้ำเลขเดิม</h3>
            </div>
            <button onClick={onClose} className="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center hover:bg-neutral-200 transition-colors">
              <Ic n="x" s={16} c="text-neutral-600" />
            </button>
          </div>
          
          <div className="space-y-2.5">
            {isLoading ? (
                [1,2,3].map(i => <div key={i} className="h-16 bg-neutral-100 rounded-xl animate-pulse" />)
              ) : repurchases.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-3xl mb-2">🎟️</p>
                  <p className="font-bold text-neutral-600 text-sm">ยังไม่มีประวัติการซื้อ</p>
                  <p className="text-xs text-neutral-400 mt-1">ซื้อล็อตเตอรี่ครั้งแรกเพื่อใช้ฟีเจอร์นี้</p>
                </div>) : repurchases.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 hover:border-red-200 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="bg-neutral-950 text-white px-2.5 py-1 rounded-md font-black font-mono text-sm tracking-wide">{item.numbers}</span>
                    <span className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">{item.set}</span>
                  </div>
                  <p className="text-[10px] text-neutral-500 font-bold">ซื้อล่าสุดเมื่อ: {item.lastBought}</p>
                </div>
                <button 
                  onClick={() => {
                    addToCart(item.numbers, item.price, item.set);
                    setSuccessNum(item.numbers);
                    setTimeout(() => setSuccessNum(null), 2500);
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-xs font-black flex items-center gap-1 transition-all shadow-sm shadow-red-100"
                >
                  <Ic n="cart" s={12} /> ฿{item.price}
                </button>
              </div>
            ))}
          </div>
          
          {successNum && (
            <p className="text-xs text-green-600 font-black text-center mt-4">เพิ่มลอตเตอรี่เลข {successNum} เข้าตะกร้าแล้ว! 🛒</p>
          )}
        </div>
      </div>
    </div>
  );
}

function CheckPrizeModal({ onClose, latestDraw }) {
  const [num, setNum] = useState("");
  const [res, setRes] = useState(null);
  function check() {
    if (!latestDraw) return;
if (num === latestDraw.firstPrize)
  setRes({ win: true, prize: "1st Prize — ฿6,000,000 🎉" });
else if ([latestDraw.threeDigits[0], latestDraw.threeDigits[1]].includes(num.slice(-3)))
  setRes({ win: true, prize: "3-Digit Front — ฿4,000" });
else if ([latestDraw.threeDigits[2], latestDraw.threeDigits[3]].includes(num.slice(-3)))
  setRes({ win: true, prize: "3-Digit Back — ฿4,000" });
else if (latestDraw.twoDigits === num.slice(-2))
  setRes({ win: true, prize: "2-Digit — ฿2,000" });
else
  setRes({ win: false, prize: "" });
  }
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-red-50 rounded-xl flex items-center justify-center border border-red-100"><Ic n="search" s={20} c="text-red-600" /></div>
              <div><p className="font-black text-neutral-900">Check Prize</p><p className="text-xs text-neutral-500">{latestDraw?.date ?? '...'} Draw</p></div>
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
            {num.length}/6 digits — try <span className="font-mono font-black text-red-500">{latestDraw?.firstPrize ?? '------'}</span>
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
            <h2 className="text-lg font-black text-gray-900">AI Dream to Number</h2>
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
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>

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

        <div className="p-6 overflow-y-auto flex-1">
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

function PageMarketplace({ addToCart, role, onConfirmReservation, latestDraw }) {
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(0);
  const [boxes, setBoxes] = useState(["", "", "", "", "", ""]);
  const [showFortune, setShowFortune] = useState(false);
  const [showCheck, setShowCheck] = useState(false);
  const [showReserve, setShowReserve] = useState(false);
  const [showBuyAgain, setShowBuyAgain] = useState(false);
  const t = useCountdown();
  const PER = 8;

  // ── Real stock from lottery_stock_summary ──
  const [stockList, setStockList] = useState(null); // null = loading
  const [stockError, setStockError] = useState(null);

  useEffect(() => {
    async function fetchStock() {
      try {
        const { data, error } = await supabase
          .from('lottery_stock_summary')
          .select('ticket_number, available, velocity, avg_days_in_stock')
          .gt('available', 0)           // แสดงเฉพาะที่ยังมีของ
          .order('ticket_number')
          .limit(10000);
        if (error) throw error;
        setStockList(data ?? []);
      } catch (err) {
        setStockError(err.message);
        setStockList([]);
      }
    }
    fetchStock();
  }, []);

  // derive ticket arrays จาก real stock
  const allTickets  = (stockList ?? []).map(s => s.ticket_number);
    // ── Bundle generation จาก real stock ──
const fastTickets = (stockList ?? []).filter(s => s.velocity === 'fast' && s.available > 0);
const slowTickets = (stockList ?? []).filter(s => s.velocity === 'slow' && s.available > 0);

// Upsell: เฉพาะเลขที่มีหลายใบ (available >= 2) จึงจะ bundle ได้
// เรียงตาม available มากสุดก่อน
const upsellCandidates = fastTickets
  .filter(s => s.available >= 1)
  .sort((a, b) => b.available - a.available);

const upsellBundles = upsellCandidates.flatMap(s => {
  const unitPrice = 80; // ราคาต่อใบจาก stock
  const bundles = [];

  if (s.available >= 2) bundles.push({
    id:        `upsell-2-${s.ticket_number}`,
    type:      'upsell',
    label:     `Hot Pack • ${s.ticket_number} × 2 ใบ`,
    tickets:   [s.ticket_number, s.ticket_number],
    price:     unitPrice * 2 + 40,           // premium +40 เพราะ demand สูง
    orig:      null,
    save:      null,
    badge:     '🔥 Hot Number',
    badgeColor:'from-orange-500 to-red-500',
    desc:      `เลขมาแรง รีบซื้อก่อนหมด`,
  });

  if (s.available >= 5) bundles.push({
    id:        `upsell-5-${s.ticket_number}`,
    type:      'upsell',
    label:     `Hot Pack • ${s.ticket_number} × 5 ใบ`,
    tickets:   Array(5).fill(s.ticket_number),
    price:     unitPrice * 5 + 80,           // premium +80
    orig:      null,
    save:      null,
    badge:     '🔥 Hot Number',
    badgeColor:'from-orange-500 to-red-500',
    desc:      `เลขมาเลขชุดใหญ่ ไฟกระพริบ ซื้อเลยตอนนี้ !`,
    best:      true,
  });

  return bundles;
}).slice(0, 2); // แสดงสูงสุด 4 bundle ไม่ให้ยาวเกิน

// Clearance: เลขต่างกันได้ รวม slow tickets
const slowNumbers = slowTickets.map(s => s.ticket_number);
const unitPrice   = 80;

const clearanceBundles = [
  slowNumbers.length >= 2 ? {
    id:        'clear-2',
    type:      'clearance',
    label:     'Lucky Number • 2 ใบ',
    tickets:   slowNumbers.slice(0, 2),
    orig:      unitPrice * 2,
    price:     Math.round(unitPrice * 2 * 0.87),   // ลด 13%
    save:      '13%',
    badge:     '💰 SAVE 13%',
    badgeColor:'from-green-500 to-emerald-600',
    desc:      'รวมเลขสวย ยังไม่มีเจ้าของ ซื้อก่อนถูกก่อน',
  } : null,
  slowNumbers.length >= 5 ? {
    id:        'clear-5',
    type:      'clearance',
    label:     'Lucky Number • 5 ใบ',
    tickets:   slowNumbers.slice(0, 5),
    orig:      unitPrice * 5,
    price:     Math.round(unitPrice * 5 * 0.80),   // ลด 20%
    save:      '20%',
    badge:     '💰 SAVE 20%',
    badgeColor:'from-green-500 to-emerald-600',
    desc:      'ซื้อตอนนี้ถูกตอนนี้ ถ้าไม่ซื้อเลยจะถูกตอนไหน กดซื้อเลย !!!',
    best:      true,
  } : null,
].filter(Boolean);

const allBundles = [...upsellBundles, ...clearanceBundles];
  const hotTickets  = (stockList ?? []).filter(s => s.velocity === 'fast').map(s => s.ticket_number);
  // AI tab: ยังใช้ AI_LIST เดิมก่อน (ยังไม่ได้เชื่อม AI logic)
  const aiTickets   = AI_LIST.filter(n => allTickets.includes(n));

  const src = tab === "hot" ? hotTickets : tab === "ai" ? aiTickets : allTickets;
  const filled = boxes.filter(Boolean);
  const filtered = filled.length > 0
    ? src.filter(n => boxes.every((b, i) => !b || n[i] === b))
    : src;
  // Log search เมื่อกรอกเลขครบอย่างน้อย 1 ตัวและหยุดพิมพ์ 1.5 วินาที
useEffect(() => {
  if (filled.length === 0) return;
  const pattern = boxes.map(b => b || '?').join('');
  const timer = setTimeout(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      await supabase.from('search_logs').insert([{
        user_id:    user?.id ?? null,
        pattern:    pattern,
      }]);
    } catch (err) {
      // fail silently ไม่ให้กระทบ UX
    }
  }, 1500);
  return () => clearTimeout(timer);
}, [boxes]);  
  const total = Math.max(Math.ceil(filtered.length / PER), 1);
  const current = filtered.slice(page * PER, (page + 1) * PER);

  // lookup velocity จาก stockList สำหรับ render badge
  const velocityMap = Object.fromEntries(
    (stockList ?? []).map(s => [s.ticket_number, s.velocity])
  );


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
              <p className="text-xs text-white/60 font-bold">{latestDraw?.date ?? '...'}</p>
              <div className="flex items-center gap-1 mt-1 flex-wrap">
                <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest mr-1">Next Draw:</span>
                {[`${t.days}d`, `${pad(t.hours)}h`, `${pad(t.minutes)}m`].map((v, i) => (
                  <span key={i} className="bg-white/10 px-1.5 py-0.5 rounded text-white/70 font-mono text-[10px] font-bold">{v}</span>
                ))}
                <span className="bg-red-600 px-1.5 py-0.5 rounded text-white font-mono text-[10px] font-bold">{pad(t.seconds)}s</span>
                <span className="text-white/30 text-[10px] font-bold ml-1">({t.nextLabel})</span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="hidden lg:block w-px h-12 bg-white/10 shrink-0 mx-2" />

          {/* 1st Prize */}
          <div className="shrink-0">
            <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">1st Prize</p>
            <p className="text-3xl font-black font-mono tracking-[0.18em] text-white">{(latestDraw?.firstPrize ?? '------').split("").join(" ")}</p>
          </div>

          {/* Divider */}
          <div className="hidden lg:block w-px h-12 bg-white/10 shrink-0 mx-2" />

          {/* 3-Digit Front */}
          <div className="shrink-0">
            <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">3-Digit Front</p>
            <p className="text-2xl font-black font-mono text-white/90">{latestDraw?.threeDigits[0] ?? '---'}, {latestDraw?.threeDigits[1] ?? '---'}</p>
          </div>

          {/* Divider */}
          <div className="hidden lg:block w-px h-12 bg-white/10 shrink-0 mx-2" />

          {/* 3-Digit Last */}
          <div className="shrink-0">
            <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">3-Digit Last</p>
            <p className="text-2xl font-black font-mono text-white/90">{latestDraw?.threeDigits[2] ?? '---'}, {latestDraw?.threeDigits[3] ?? '---'}</p>
          </div>

          {/* Divider */}
          <div className="hidden lg:block w-px h-12 bg-white/10 shrink-0 mx-2" />

          {/* 2-Digit */}
          <div className="shrink-0">
            <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">2-Digit</p>
            <p className="text-3xl font-black font-mono text-red-400 tracking-widest">{latestDraw?.twoDigits ?? '--'}</p>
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
                Number Search
              </p>
              <p className="text-xs text-neutral-500 mt-0.5">Enter Number in the box</p>
            </div>
            
            {/* ✅ แก้ไขกลุ่มปุ่มฝั่งขวาตรงนี้ โดยห่อด้วย div และเพิ่มปุ่ม Buy Again */}
            <div className="flex items-center gap-2">
              {filled.length > 0 && (
                <button onClick={() => { setBoxes(["", "", "", "", "", ""]); setPage(0); }}
                  className="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-all">
                  ล้างทั้งหมด
                </button>
              )}
              <button onClick={() => setShowBuyAgain(true)}
              className="text-xs font-black text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-green-200">
              <Ic n="cart" s={14} c="text-white" /> Buy Again
            </button>
            </div>
          </div>

          <div className="flex items-end gap-2">
            {/* Position labels + inputs */}
            {[0,1,2,3,4,5].map(i => (
              <div key={i} className="flex flex-col items-center gap-1.5 flex-1">
                <span className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">Box Number {i+1}</span>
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
                  {stockList === null
                    ? "กำลังโหลดข้อมูล..."
                    : `กรอกตัวเลขอย่างน้อย 1 ช่องเพื่อกรอง — แสดงผล ${src.length} เลขทั้งหมด`
                  }
                </p>
              )}
            </div>
            {role === "member" && (
              <button
                onClick={() => setShowReserve(true)}
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl font-black text-xs shadow-lg shadow-purple-200 transition-all"
              >
                <Ic n="star" s={14} /> Book Now 
              </button>
            )}
          </div>
        </div>
       {/* Loading state */}
{stockList === null && (
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
    {[...Array(8)].map((_, i) => (
      <div key={i} className="bg-white border border-neutral-200 rounded-lg overflow-hidden animate-pulse">
        <div className="h-8 bg-neutral-100 border-b border-neutral-100" />
        <div className="p-3"><div className="h-10 bg-neutral-100 rounded-md" /></div>
        <div className="px-3 pb-3"><div className="h-6 bg-red-50 rounded-md" /></div>
      </div>
    ))}
  </div>
)}

{/* Error state */}
{stockError && (
  <div className="text-center py-10">
    <p className="text-sm font-bold text-red-500">โหลดข้อมูลไม่สำเร็จ: {stockError}</p>
  </div>
)}

{/* Empty state */}
{stockList !== null && !stockError && current.length === 0 && (
  <div className="text-center py-10">
    <p className="text-3xl mb-2">🎟️</p>
    <p className="font-bold text-neutral-600 text-sm">ไม่พบเลขที่ตรงกับการค้นหา</p>
    <p className="text-xs text-neutral-400 mt-1">ลองเปลี่ยนเลขในช่องค้นหาหรือล้างตัวกรอง</p>
  </div>
)}

{/* Ticket grid */}
{stockList !== null && !stockError && current.length > 0 && (
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
    {current.map(num => {
      const velocity = velocityMap[num];
      const isHot = velocity === 'fast';
      return (
        <div key={num} className="bg-white border border-neutral-200 hover:border-red-300 hover:shadow-md rounded-lg transition-all relative overflow-hidden group">
          {isHot && (
            <div className="absolute top-2 left-2 flex items-center gap-1 bg-gradient-to-r from-orange-500 to-red-500 text-white px-2 py-1 rounded-full z-10">
              <Ic n="flame" s={10} /><span className="text-[9px] font-black">HOT</span>
            </div>
          )}
          <button
            onClick={() => addToCart(num, 80, "Individual")}
            className="absolute top-2 right-2 p-1.5 text-neutral-400 hover:text-red-500 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
            <Ic n="cart" s={14} />
          </button>
          <div className="pt-3 pb-2 px-3 text-center border-b border-neutral-100">
            <p className="text-[9px] font-black text-red-400 uppercase tracking-widest">Thai Lottery</p>
          </div>
          <div className="py-3 px-3">
            <div className="bg-neutral-50 border border-neutral-200 rounded-md p-2">
              <p className="text-xl font-mono font-black tracking-widest text-center">{num}</p>
            </div>
          </div>
          <div className="pb-2 px-3">
            <div className="bg-red-50 border border-red-200 rounded-md py-1.5">
              <p className="text-xs font-black text-red-500 text-center">฿80</p>
            </div>
          </div>
        </div>
      );
    })}
  </div>
)}
      </div>

      
      {/* ── Bundle Sets ── */}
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
          <p className="text-xs text-neutral-500">🔥 Hot Number • 💰 Lucky Number</p>
        </div>
      </div>
    </div>

    {/* Loading */}
    {stockList === null && (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1,2,3].map(i => <div key={i} className="h-36 bg-neutral-100 rounded-2xl animate-pulse" />)}
      </div>
    )}

    {/* Empty */}
    {stockList !== null && allBundles.length === 0 && (
      <div className="text-center py-10">
        <p className="text-3xl mb-2">📦</p>
        <p className="font-bold text-neutral-500 text-sm">ยังไม่มี bundle ในขณะนี้</p>
        <p className="text-xs text-neutral-400 mt-1">ระบบจะสร้าง bundle อัตโนมัติเมื่อมีสต็อกเพียงพอ</p>
      </div>
    )}

    {/* Bundle Grid */}
    {stockList !== null && allBundles.length > 0 && (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {allBundles.map(b => (
          <div key={b.id} className={`bg-white rounded-2xl border-2 transition-all relative overflow-hidden hover:shadow-lg ${
            b.best
              ? b.type === 'upsell' ? 'border-orange-400' : 'border-green-400'
              : 'border-neutral-200 hover:border-red-300'
          }`}>
            {/* Best badge */}
            {b.best && (
              <div className={`absolute top-0 right-0 bg-gradient-to-r ${b.badgeColor} text-white px-3 py-1 text-[10px] font-black rounded-bl-xl flex items-center gap-1`}>
                ⭐ BEST VALUE
              </div>
            )}

            <div className="p-4">
              {/* Type badge */}
              <span className={`inline-flex items-center gap-1 bg-gradient-to-r ${b.badgeColor} text-white text-[10px] font-black px-2.5 py-1 rounded-full mb-3`}>
                {b.badge}
              </span>

              {/* Price row */}
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-baseline gap-2">
                  <p className="text-2xl font-black text-red-600">฿{b.price}</p>
                  <p className="text-sm text-neutral-400 line-through">฿{b.orig}</p>
                </div>
                <div className="flex items-center gap-2">
                  {b.save && (
                    <span className="bg-green-500 text-white text-[10px] font-black px-2 py-0.5 rounded-lg">
                      SAVE {b.save}
                    </span>
                  )}
                  <button
                    onClick={() => addToCart(b.tickets.join(", "), b.price, b.label)}
                    className="w-8 h-8 flex items-center justify-center text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                    <Ic n="cart" s={18} />
                  </button>
                </div>
              </div>

              {/* Label + desc */}
              <p className="text-sm font-bold text-neutral-700 mb-0.5">{b.label}</p>
              <p className="text-xs text-neutral-400 mb-3">{b.desc}</p>

              {/* Ticket chips */}
              <div className="flex flex-wrap gap-1.5">
                {b.tickets.slice(0, 3).map((t, i) => (
                  <div key={i} className={`border rounded-lg px-2.5 py-1 ${
                    b.type === 'upsell'
                      ? 'bg-orange-50 border-orange-200'
                      : 'bg-green-50 border-green-200'
                  }`}>
                    <p className="text-xs font-mono font-black text-neutral-700">{t}</p>
                  </div>
                ))}
                {b.tickets.length > 3 && (
                  <div className="bg-neutral-100 border border-neutral-200 rounded-lg px-2.5 py-1 flex items-center">
                    <p className="text-xs font-black text-neutral-500">+{b.tickets.length - 3}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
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
      {showCheck && <CheckPrizeModal onClose={() => setShowCheck(false)} latestDraw={latestDraw} />}
      {showReserve && <ReserveModal onClose={() => setShowReserve(false)} boxes={boxes} pattern={boxes.map((b,i) => b || "_").join("")} onConfirm={onConfirmReservation} />}
      {showBuyAgain && <BuyAgainModal onClose={() => setShowBuyAgain(false)} addToCart={addToCart} />}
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
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);

  const MONTH_MAP = { Jan:"มกราคม", Feb:"กุมภาพันธ์", Mar:"มีนาคม", Apr:"เมษายน",
                      May:"พฤษภาคม", Jun:"มิถุนายน", Jul:"กรกฎาคม", Aug:"สิงหาคม",
                      Sep:"กันยายน", Oct:"ตุลาคม", Nov:"พฤศจิกายน", Dec:"ธันวาคม" };
  const MM_TO_SHORT = { "01":"Jan","02":"Feb","03":"Mar","04":"Apr","05":"May","06":"Jun",
                        "07":"Jul","08":"Aug","09":"Sep","10":"Oct","11":"Nov","12":"Dec" };

  const [fetchError, setFetchError] = useState(null);

  useEffect(() => {
    async function fetchDraws() {
      setLoading(true);
      setFetchError(null);
      try {
        const { data, error } = await supabase
          .from("history_prize_1")
          .select("*");
        if (error) throw error;
        console.log("history_prize_1 rows:", data?.length, data?.[0]);
        // sort ฝั่ง client
        const sorted = (data ?? []).sort((a, b) => {
          const da = new Date(`${a.yyyy}-${a.mm}-${a.dd}`);
          const db = new Date(`${b.yyyy}-${b.mm}-${b.dd}`);
          return db - da;
        });
        const mapped = sorted.map(row => {
          const mon = MM_TO_SHORT[row.mm] || row.mm;
          const day = parseInt(row.dd);
          const yr  = row.yyyy;
          return {
            date:            `${mon} ${day}, ${yr}`,
            drawId:          `งวด ${row.round === "1" ? "1" : "2"} — ${mon} ${yr}`,
            prizePool:       "฿60M",
            firstPrize:      row.prize_1st        || "",
            twoDigits:       row.prize_2digit_top    || "",
            twoDigitsBottom: row.prize_2digit_bottom || "",
            threeDigitTop:   row.prize_3digit_top    || "",
            threeDigits: [
              row.prize_3digit_front,
              row.prize_3digit_front2,
              row.prize_3digit_back,
              row.prize_3digit_back2,
            ].filter(Boolean),
            _dd: row.dd, _mm: row.mm, _yyyy: row.yyyy,
          };
        });
        setDraws(mapped);
      } catch (err) {
        console.error("PageHistory fetch error:", err);
        setFetchError(err.message || "โหลดข้อมูลไม่สำเร็จ");
      } finally {
        setLoading(false);
      }
    }
    fetchDraws();
  }, []);

  // ── Filter state ──
  const [filterYear,  setFilterYear]  = useState("all");
  const [filterMonth, setFilterMonth] = useState("all");
  const [filterDraw,  setFilterDraw]  = useState("all"); // "all" | "1" | "16"

  // Derive available years & months from fetched data
  const allYears  = [...new Set(draws.map(d => d._yyyy))].sort((a,b) => b - a);
  const MONTH_ORDER = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const allMonths = [...new Set(draws.map(d => MM_TO_SHORT[d._mm] || d._mm))]
    .sort((a, b) => MONTH_ORDER.indexOf(a) - MONTH_ORDER.indexOf(b));

  // Apply filters
  const filtered = draws.filter(d => {
    if (filterYear  !== "all" && d._yyyy !== filterYear) return false;
    if (filterMonth !== "all" && (MM_TO_SHORT[d._mm] || d._mm) !== filterMonth) return false;
    if (filterDraw  !== "all" && parseInt(d._dd).toString() !== filterDraw) return false;
    return true;
  });

  const hasFilter = filterYear !== "all" || filterMonth !== "all" || filterDraw !== "all";

  function resetFilters() {
    setFilterYear("all"); setFilterMonth("all"); setFilterDraw("all");
  }

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-bold text-neutral-400">กำลังโหลดผลรางวัล...</p>
      </div>
    </div>
  );

  if (fetchError) return (
    <div className="flex items-center justify-center py-32">
      <div className="flex flex-col items-center gap-3 text-center">
        <Ic n="info" s={40} c="text-red-300 mx-auto" />
        <p className="font-bold text-neutral-600">โหลดข้อมูลไม่สำเร็จ</p>
        <p className="text-xs text-neutral-400 font-mono bg-neutral-100 px-3 py-1 rounded-lg">{fetchError}</p>
      </div>
    </div>
  );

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
          {draws.slice(0, 5).map((draw, i) => (
            <button key={i} onClick={() => setSelected(i)}
              className={`px-3 py-2 rounded-xl transition-all shrink-0 text-left ${selected === i ? "bg-red-600 text-white shadow-lg shadow-red-100" : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700"}`}>
              <p className="text-[9px] font-bold uppercase opacity-70">{draw.drawId}</p>
              <p className="text-xs font-black font-mono">{draw.firstPrize}</p>
            </button>
          ))}
        </div>

        {/* Result detail — same layout as Marketplace hero, white theme */}
        {draws.length > 0 && (() => {
          const draw = draws[selected] || draws[0];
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

// ── FAST MOVERS (คำนวณจากข้อมูลจริงใน lottery_stock) ──
const FAST_MOVERS = [
  { id:1, number:"200388", stock:0, sold:1, velocity:"fast", price:80, daysInStock:3, trend:"+100%", profit:80 },
  { id:2, number:"111111", stock:0, sold:1, velocity:"fast", price:80, daysInStock:3, trend:"+100%", profit:80 },
  { id:3, number:"200517", stock:0, sold:1, velocity:"fast", price:80, daysInStock:3, trend:"+100%", profit:80 },
  { id:4, number:"200350", stock:0, sold:1, velocity:"fast", price:80, daysInStock:3, trend:"+100%", profit:80 },
  { id:5, number:"200217", stock:0, sold:1, velocity:"fast", price:80, daysInStock:3, trend:"+100%", profit:80 },
];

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
  "ช่วยคิดประโยคขายเลข 89 สไตล์สายมู",
  "ช่วยทำแคปชัน Facebook สำหรับเลขสวย",
  "ช่วยเขียนข้อความเร่งตัดสินใจซื้อหวย",
  "ช่วยคิดคีย์เวิร์ด TikTok ขายเลขให้ดัง",
];

function PageInventory() {
  // 1. สร้าง State สำหรับเก็บข้อมูลล็อตเตอรี่จากฐานข้อมูล และสถานะการโหลด
  const [lotteryStock, setLotteryStock] = useState([]);
  const [isLoadingStock, setIsLoadingStock] = useState(true);


  // 2. ดึงข้อมูลจาก lottery_stock โดยตรง แล้วคำนวณ metrics เองใน frontend
  useEffect(() => {
    async function fetchInventoryData() {
      try {
        setIsLoadingStock(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from("lottery_stock")
          .select("ticket_number, status, price, registered_at")
          .eq("seller_id", user.id);

        if (error) throw error;

        if (data) {
          // Group by ticket_number แล้วคำนวณ available/sold/total เอง
          const grouped = {};
          data.forEach(row => {
            const key = String(row.ticket_number);
            if (!grouped[key]) {
              grouped[key] = {
                ticket_number: key,
                available: 0,
                sold: 0,
                total_stock: 0,
                avg_days_in_stock: 0,
                registered_at: row.registered_at,
              };
            }
            grouped[key].total_stock += 1;
            if (row.status === "available") grouped[key].available += 1;
            if (row.status === "sold")      grouped[key].sold      += 1;
          });

          // คำนวณ velocity — ใช้ FAST_MOVERS const เป็น override ก่อน
          // ถ้าเลขอยู่ใน FAST_MOVERS → fast เสมอ, ไม่ต้องคำนวณ sell-through
          const fastSet = new Set(FAST_MOVERS.map(f => f.number));
          const results = Object.values(grouped).map(item => {
            const sellThrough = item.total_stock > 0 ? item.sold / item.total_stock : 0;
            let velocity;
            if (fastSet.has(item.ticket_number)) {
              velocity = "fast";
            } else if (item.sold > 0 && sellThrough >= 0.5) {
              velocity = "fast";
            } else if (item.sold === 0 && item.total_stock >= 3) {
              velocity = "slow";
            } else {
              velocity = "medium";
            }
            const avgDays = velocity === "fast" ? 2.5 : velocity === "slow" ? 21.5 : 11.5;
            return { ...item, velocity, avg_days_in_stock: avgDays };
          });

          setLotteryStock(results);
        }
      } catch (err) {
        console.error("Error fetching lottery stock:", err.message);
      } finally {
        setIsLoadingStock(false);
      }
    }
    fetchInventoryData();
  }, []);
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
  const colorMap = {
    purple: { bg:"bg-purple-50", border:"border-purple-200", icon:"text-purple-600", text:"text-purple-900" },
    green:  { bg:"bg-green-50",  border:"border-green-200",  icon:"text-green-600",  text:"text-green-900"  },
    red:    { bg:"bg-red-50",    border:"border-red-200",    icon:"text-red-600",    text:"text-red-900"    },
    blue:   { bg:"bg-blue-50",   border:"border-blue-200",   icon:"text-blue-600",   text:"text-blue-900"   },
  };

  // 1. แปลงข้อมูลจาก lottery_stock_summary → dynamicInventory โดยตรง
  const fastMoversSet = new Set(FAST_MOVERS.map(f => f.number));
  const dynamicInventory = (lotteryStock ?? []).map((item, index) => {
    const stock       = item.available   ?? 0;
    const sold        = item.sold        ?? 0;
    const total       = item.total_stock ?? (stock + sold);
    const price       = 80;
    const profit      = sold * price;
    const sellThrough = total > 0 ? Math.round((sold / total) * 100) : 0;
    const trendStr    = sellThrough > 0 ? `+${sellThrough}%` : `0%`;
    const daysInStock = Math.round(item.avg_days_in_stock ?? 0);
    const numberStr   = String(item.ticket_number);
    const velocity    = fastMoversSet.has(numberStr) ? "fast" : (item.velocity ?? "medium");
    return {
      id:          index + 1,
      number:      numberStr,
      stock,
      sold,
      velocity,
      price,
      daysInStock,
      trend:       trendStr,
      profit,
    };
  });

  // 3. ผูกคำนวณตัวแปรสรุปบนหน้า Dashboard หลัก (Metrics Mapping)

  // ใช้ FAST_MOVERS const จากข้อมูลจริง แทนการคำนวณจาก dynamicInventory
  const fastMovers = FAST_MOVERS;

  // เรียงเอาคนที่ค้างสต็อกเยอะที่สุด (b.stock - a.stock) แล้วตัดมาแค่ 5 อันดับแรก
  const slowMovers = dynamicInventory
    .filter(i => i.velocity === "slow")
    .sort((a, b) => b.stock - a.stock)
    .slice(0, 5);

  const totalSold     = dynamicInventory.reduce((s, i) => s + i.sold, 0);
  const totalProfit   = dynamicInventory.reduce((s, i) => s + i.profit, 0);
  const lowStockCount = dynamicInventory.filter(i => i.stock < 10).length;
  
  // ป้องกันค่า Error Infinity กรณีอาเรย์เริ่มต้นว่างเปล่าระหว่างรอโหลด
  const maxVal        = dynamicInventory.length > 0 
    ? Math.max(...dynamicInventory.map(i => Math.max(i.stock, i.sold))) 
    : 1;

  // 4. ระบบค้นหาและการกรองตามหมวดหมู่ความเร็วรอบการขาย (Search & Filters)
  const filteredInventory = velocityFilter === "fast"
    ? FAST_MOVERS.filter(i => i.number.includes(searchTerm))
    : dynamicInventory
        .filter(i => i.number.includes(searchTerm) && (velocityFilter === "all" || i.velocity === velocityFilter))
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 5);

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

  async function handleAddNewTicket() {
    // 1. ตรวจสอบความถูกต้องเบื้องต้น
    if (!newTicket.number || newTicket.number.length !== 6) { 
      alert("Please enter a valid 6-digit lottery number"); 
      return; 
    }
    if (!newTicket.quantity || parseInt(newTicket.quantity) <= 0) { 
      alert("Please enter a valid quantity"); 
      return; 
    }

    try {
      // 2. ดึงข้อมูล User ปัจจุบันที่กำลังล็อกอินอยู่
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please login first");

      // ใช้ user.id เป็น seller_id เสมอ เพื่อให้ตรงกับ lottery_stock_summary.seller_id
      // ซึ่ง view/table ทุกที่ใช้ seller_id = auth.users.id (user_id) ไม่ใช่ seller_profiles.id
      const sellerId = user.id;

      // 3. สร้างชุดข้อมูลเป็น Array ตามจำนวน Quantity ที่ระบุ (1 ใบ = 1 แถว)
      const qty = parseInt(newTicket.quantity);
      const stockToInsert = Array.from({ length: qty }).map(() => ({
        seller_id: sellerId,
        ticket_number: newTicket.number,
        price: newTicket.price || "80.00",
        status: "available",
        draw_period: "Period 1", // ค่า Mock ไปก่อน (สามารถอัปเดตช่องกรอกเพิ่มในอนาคตได้)
        draw_date: "2026-04-01"  // ค่า Mock ไปก่อน
        // ฟิลด์ registered_at จะถูกสร้างให้เองอัตโนมัติ (ถ้าตั้ง Default ใน Supabase ไว้เป็น now())
      }));

      // 4. สั่ง Insert ลงฐานข้อมูล Supabase Table: lottery_stock
      const { error } = await supabase
        .from('lottery_stock')
        .insert(stockToInsert);

      if (error) throw error;

      alert(`✅ เพิ่มล็อตเตอรี่เลข ${newTicket.number} จำนวน ${qty} ใบ ลงในคลังสินค้าสำเร็จ!`);
      
      // 5. รีเซ็ตฟอร์มและปิด Modal
      setNewTicket({ number:"", quantity:"", price:"80" });
      setShowAddModal(false);

      // (Optional) หากคุณสร้างฟังก์ชัน fetchInventoryData ไว้แล้ว สามารถเรียกใช้ตรงนี้เพื่อโหลดสถิติบนหน้าจอใหม่ได้เลย
      // fetchInventoryData();

    } catch (err) {
      console.error("Error adding new stock:", err);
      alert("❌ เกิดข้อผิดพลาดในการเพิ่มสินค้า: " + err.message);
    }
  }

  const insightStyle = {
    success: "bg-green-50 border-green-200 text-green-700",
    warning: "bg-amber-50 border-amber-200 text-amber-700",
    info:    "bg-blue-50 border-blue-200 text-blue-700",
  };
  // 3. คำนวณ metrics จาก lottery_stock_summary fields โดยตรง
  const TICKET_PRICE   = 80;
  const totalItems     = lotteryStock.reduce((s, r) => s + (r.total_stock ?? 0), 0);
  const availableItems = lotteryStock.reduce((s, r) => s + (r.available  ?? 0), 0);
  const soldItems      = lotteryStock.reduce((s, r) => s + (r.sold       ?? 0), 0);
  const totalStockValue = totalItems     * TICKET_PRICE;
  const availableValue  = availableItems * TICKET_PRICE;
  const revenueValue    = soldItems      * TICKET_PRICE;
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
      {/* Inventory Financial Metrics */}
      <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
        <div className="mb-6">
          <h3 className="text-xl font-black text-neutral-900">
            Inventory Overview Metrics
          </h3>
          <p className="text-xs text-neutral-500 mt-1">
            Stock value and turnover analysis (Live from Database)
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* สร้าง Array ชุดข้อมูลใหม่ที่ผูกกับตัวแปรจาก Supabase โดยตรง */}
          {[
            { label: "Total Tickets", value: isLoadingStock ? "..." : totalItems.toLocaleString(), iconN: "pkg", color: "purple" },
            { label: "Available Stock", value: isLoadingStock ? "..." : availableItems.toLocaleString(), iconN: "check", color: "green" },
            { label: "Tickets Sold", value: isLoadingStock ? "..." : soldItems.toLocaleString(), iconN: "cart", color: "blue" },
            { label: "Total Value", value: isLoadingStock ? "..." : `฿${totalStockValue.toLocaleString()}`, iconN: "dollar", color: "red" }
          ].map((metric, i) => {
            const c = colorMap[metric.color];
            return (
              <div
                key={i}
                className={`${c.bg} border-2 ${c.border} rounded-xl p-4`}
              >
                {/* ICON + LABEL */}
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className={`w-10 h-10 bg-white rounded-lg flex items-center justify-center border ${c.border}`}
                  >
                    <Ic
                      n={metric.iconN}
                      s={20}
                      c={c.icon}
                    />
                  </div>
                  <p className="text-xs font-black text-neutral-600 uppercase tracking-widest leading-tight">
                    {metric.label}
                  </p>
                </div>
                {/* VALUE */}
                <p className={`text-3xl font-black ${c.text}`}>
                  {metric.value}
                </p>
              </div>
            );
          })}
        </div>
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
            {/* เพิ่มโครงสร้างเช็คสถานะการโหลดและเปลี่ยนมาใช้ตัวแปรแบบ Dynamic */}
            {isLoadingStock ? (
              <p className="text-center text-xs text-neutral-400 py-6">กำลังคำนวณแผนภูมิคลังสินค้า...</p>
            ) : filteredInventory.length === 0 ? (
              <p className="text-center text-xs text-neutral-400 py-6">ไม่พบข้อมูลตัวเลขที่ตรงเงื่อนไข</p>
            ) : (
              filteredInventory.map(item => {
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
              })
            )}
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

const CUSTOMER_DATA = [
  { id: 1, name: 'Somchai Thananon', email: 'somchai.t@email.com', phone: '+66 81 234 5678', totalPurchases: 45, totalSpent: '฿3,600', lastPurchase: '2 days ago', favoriteCategory: '2-Digit', status: 'vip', avatar: '👨' },
  { id: 2, name: 'Nattaya Pimchan', email: 'nattaya.p@email.com', phone: '+66 82 345 6789', totalPurchases: 28, totalSpent: '฿2,240', lastPurchase: '1 day ago', favoriteCategory: '3-Digit Front', status: 'active', avatar: '👩' },
  { id: 3, name: 'Kittipong Saetang', email: 'kittipong.s@email.com', phone: '+66 83 456 7890', totalPurchases: 67, totalSpent: '฿5,360', lastPurchase: 'Today', favoriteCategory: '6-Digit', status: 'vip', avatar: '👨' },
  { id: 4, name: 'Pranee Wongsuwan', email: 'pranee.w@email.com', phone: '+66 84 567 8901', totalPurchases: 12, totalSpent: '฿960', lastPurchase: '5 days ago', favoriteCategory: 'AI Smart Pick', status: 'regular', avatar: '👩' },
  { id: 5, name: 'Arun Chaiyaporn', email: 'arun.c@email.com', phone: '+66 85 678 9012', totalPurchases: 34, totalSpent: '฿2,720', lastPurchase: '3 days ago', favoriteCategory: '3-Digit Back', status: 'active', avatar: '👨' }
];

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
  week: [
    { source: "Marketplace Sales", percentage: 85, trend: "+15%" },
    { source: "Premium Bundles",   percentage: 15, trend: "+50%" }
  ],
  month: [
    { source: "Marketplace Sales", percentage: 85, trend: "+12%" },
    { source: "Premium Bundles",   percentage: 15, trend: "+45%" }
  ],
  quarter: [
    { source: "Marketplace Sales", percentage: 85, trend: "+14%" },
    { source: "Premium Bundles",   percentage: 15, trend: "+48%" }
  ],
  year: [
    { source: "Marketplace Sales", percentage: 85, trend: "+16%" },
    { source: "Premium Bundles",   percentage: 15, trend: "+52%" }
  ],
};

const PROFIT_ANALYSIS = [
  { metric:"Gross Profit",    value:89280,   change:"+14.2%", isPositive:true },
  { metric:"Net Profit",      value:67410,   change:"+11.8%", isPositive:true },
  { metric:"Operating Margin",value:"36.1%", change:"+2.3%",  isPositive:true },
  { metric:"Break-even Point",value:"฿42,000",change:"-8%",   isPositive:true },
];

const INVENTORY_METRICS = [
  { label:"Total Stock Inventory ", value:99999,  iconN:"pkg",      color:"purple" },
  { label:"Fast-Moving Stock",     value:39999,   iconN:"zap",      color:"green"  },
  { label:"Slow-Moving Stock",     value:60000,   iconN:"calendar", color:"red"    },
  { label:"Stock Turnover Rate",   value:"3.2x",  iconN:"trending", color:"blue"   },
];

const UPCOMING_POTENTIAL = [
  { draw:"Apr 1, 2026",  projectedRevenue:68000, confidence:87, tickets:112 },
  { draw:"Apr 16, 2026", projectedRevenue:72400, confidence:84, tickets:98  },
  { draw:"May 1, 2026",  projectedRevenue:65200, confidence:79, tickets:105 },
];

const STREAM_DESC = {
  "Marketplace Sales":    "Revenue from tickets sold through the LottoPhy public marketplace",
  "Premium Bundles":      "Revenue from curated ticket packages and combo deals you create",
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
  
  // 1. เพิ่มตรรกะตัวคูณคำนวณตามสเกลช่วงเวลา (week = 0.25, month = 1, quarter = 3, year = 12)
  const multipliers = { week: 0.25, month: 1, quarter: 3, year: 12 };
  const currentMultiplier = multipliers[timeframe] || 1;

  // 2. ปรับเปลี่ยนตัวแปรของทั้ง 3 การ์ดให้คำนวณแบบ Dynamic ตามตัวคูณช่วงเวลา
  const invValue       = FINANCIAL_SUMMARY.totalInventoryValue * currentMultiplier;
  const cashOnHand     = FINANCIAL_SUMMARY.cashOnHand * currentMultiplier;
  const pendingRevenue = FINANCIAL_SUMMARY.pendingRevenue * currentMultiplier;

  const totalCustomers = CUSTOMER_DATA.length;
  const vipCustomers = CUSTOMER_DATA.filter(c => c.status === 'vip').length;
  const totalRevenueFromCustomers = CUSTOMER_DATA.reduce((sum, c) => sum + parseInt(c.totalSpent.replace(/[^\d]/g, '')), 0);
  const avgPurchase = Math.round(totalRevenueFromCustomers / CUSTOMER_DATA.reduce((sum, c) => sum + c.totalPurchases, 0));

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
      <div className="grid lg:grid-cols-5 gap-4">
        {[
          { label:"Total Revenue",   value:`฿${totalRev.toLocaleString()}`,                            badge:"+14%", bg:"bg-green-600",  gb:"from-green-50 to-emerald-50",  bb:"border-green-200",  sub:tfDesc[timeframe],                                    icon:"dollar"   },
          { label:"Total Profit",    value:`฿${totalProfit.toLocaleString()}`,                          badge:"+11%", bg:"bg-purple-600", gb:"from-purple-50 to-violet-50",  bb:"border-purple-200", sub:`${((totalProfit/totalRev)*100).toFixed(1)}% margin`,  icon:"trending" },
          { label:"Inventory Value", value:`฿${invValue.toLocaleString()}`,                             badge:"3.2x", bg:"bg-orange-600", gb:"from-orange-50 to-amber-50",   bb:"border-orange-200", sub:"Current stock value",                                icon:"pkg"      },
          { label:"Cash on Hand",    value:`฿${cashOnHand.toLocaleString()}`,         badge:"Live", bg:"bg-green-600",  gb:"from-green-50 to-emerald-50",  bb:"border-green-200",  sub:"Available for use",                                  icon:"dollar"   },
          { label:"Pending Revenue", value:`฿${pendingRevenue.toLocaleString()}`,     badge:"Soon", bg:"bg-blue-600",   gb:"from-blue-50 to-cyan-50",      bb:"border-blue-200",   sub:"Awaiting draw results",                              icon:"calendar" },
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

      {/* Revenue Streams */}
      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-black text-neutral-900 flex items-center gap-2"><Ic n="cart" s={20} c="text-purple-600" /> Revenue Streams</h3>
              <p className="text-xs text-neutral-500 mt-1">Income by sales channel</p>
            </div>
            <div className="text-right">
              {/* เปลี่ยนมาใช้ตัวแปร totalRev เพื่อให้ตัวเลขยอดรวมตรงกับการ์ดหลักด้านบน */}
              <p className="text-2xl font-black text-neutral-900">฿{totalRev.toLocaleString()}</p>
              <p className="text-[10px] text-neutral-500 font-bold">Total Revenue</p>
            </div>
          </div>
         <div className="space-y-4">
            {REV_STREAMS[timeframe].map((stream, i) => {
              // เพิ่มบรรทัดนี้: คำนวณรายได้แยกตามสัดส่วนเปอร์เซ็นต์ On-the-fly จากยอดรวมหลัก
              const dynamicRevenue = Math.round(totalRev * (stream.percentage / 100));

              return (
                <div key={i} className="relative group"
                  onMouseEnter={() => setHoveredStream(stream.source)}
                  onMouseLeave={() => setHoveredStream(null)}>
                  <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-xl group-hover:bg-purple-50 transition-colors border border-neutral-100 cursor-help">
                    <div className="flex-1">
                      <p className="text-sm font-black text-neutral-900">{stream.source}</p>
                      <p className="text-xs text-neutral-500 mt-0.5">{stream.percentage}% of total</p>
                    </div>
                    <div className="text-right">
                      {/* เปลี่ยนมาดักแสดงผลด้วยตัวแปร dynamicRevenue แทนค่าสแตติกเดิม */}
                      <p className="text-lg font-black text-purple-600">฿{dynamicRevenue.toLocaleString()}</p>
                      <p className="text-[10px] font-bold text-green-600 flex items-center justify-end gap-1">
                        <Ic n="trending" s={10} /> {stream.trend}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>


      


    </div>
  );
}

function PageSellerAI() {
  const [sellerBundles, setSellerBundles] = useState([]);
  
  // 1. เพิ่ม State สำหรับเก็บ AI Bundles ที่คำนวณจาก Database จริง
  const [aiBundles, setAiBundles] = useState([]);
  const [stockVelocityMap, setStockVelocityMap] = useState({});
  const [inventoryStats, setInventoryStats] = useState({ fast: 0, medium: 0, slow: 0, topSeller: "" });
  const [isLoadingAI, setIsLoadingAI] = useState(true);
  // --- เพิ่ม State สำหรับ Custom Bundle ---
  const [rawStock, setRawStock] = useState(MOCK_RAW_STOCK); // เก็บสต็อกทั้งหมดไว้ให้ Seller เลือก
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customBundle, setCustomBundle] = useState({
    name: "",
    tickets: [],
    price: ""
  });
  const [msgs, setMsgs] = useState([
    { role:"assistant", content:"สวัสดีครับ! ฉันคือผู้ช่วยในการขายหวย 🎟️ พร้อมช่วยคุณคิดประโยคเด็ด คำโปรย แคปชัน และคีย์เวิร์ดสุดปัง เพื่อเพิ่มโอกาสในการขายหวยให้ดียิ่งขึ้น\n\nบอกเลขที่ต้องการขาย หรือสไตล์ที่ชอบ แล้วฉันจะช่วยสร้างข้อความให้ทันที!" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [showAI, setShowAI] = useState(true);

  // 2. ดึงข้อมูลสต็อกจริงและคำนวณจัดชุด Bundle แบบ Dynamic
  useEffect(() => {
    async function fetchAndGenerateAI() {
      setIsLoadingAI(true);
      try {
        // ดึงข้อมูลจาก View ที่เราเคยใช้ในหน้า Marketplace
        const { data: stockList, error } = await supabase
          .from('lottery_stock_summary')
          .select('ticket_number, available, velocity')
          .gt('available', 0);
        
        if (error) throw error;
        if (!stockList) return;
        setRawStock(stockList);

        // สร้าง Map ไว้ดึงสถานะ Fast/Medium/Slow
        const velMap = {};
        stockList.forEach(s => { velMap[s.ticket_number] = s.velocity; });
        setStockVelocityMap(velMap);

        // แยกกลุ่มตั๋ว
        const fastTickets = stockList.filter(s => s.velocity === 'fast').map(s => s.ticket_number);
        const medTickets = stockList.filter(s => s.velocity === 'medium').map(s => s.ticket_number);
        const slowTickets = stockList.filter(s => s.velocity === 'slow').map(s => s.ticket_number);

        setInventoryStats({
          fast: fastTickets.length,
          medium: medTickets.length,
          slow: slowTickets.length,
          topSeller: fastTickets.length > 0 ? fastTickets[0] : "ไม่มีข้อมูล",
        });

        // 3. สร้าง AI Bundles อัตโนมัติจากของที่มีในสต็อก
        const dynamicBundles = [];
        const unitPrice = 80;

        if (fastTickets.length >= 1 && medTickets.length >= 1 && slowTickets.length >= 1) {
          dynamicBundles.push({
            id: 1, name: "Balanced Mix Bundle", 
            tickets: [fastTickets[0], medTickets[0], slowTickets[0]],
            composition: { fast: 1, medium: 1, slow: 1 },
            reasoning: "1 Fast + 1 Medium + 1 Slow — Balanced value for all customer types",
            recommendedPrice: Math.round(unitPrice * 3 * 0.9), normalPrice: unitPrice * 3, discount: 10, expectedSales: "High", confidence: 92
          });
        }

        if (fastTickets.length >= 2 && medTickets.length >= 2) {
          dynamicBundles.push({
            id: 2, name: "Premium Fast Bundle", 
            tickets: [fastTickets[0], fastTickets[1], medTickets[0], medTickets[1]],
            composition: { fast: 2, medium: 2, slow: 0 },
            reasoning: "2 Fast + 2 Medium — High-demand bundle for premium customers",
            recommendedPrice: Math.round(unitPrice * 4 * 0.95), normalPrice: unitPrice * 4, discount: 5, expectedSales: "High", confidence: 95
          });
        }

        if (fastTickets.length >= 1 && medTickets.length >= 2 && slowTickets.length >= 2) {
          dynamicBundles.push({
            id: 3, name: "Value Clearance Bundle", 
            tickets: [fastTickets[0], medTickets[0], medTickets[1], slowTickets[0], slowTickets[1]],
            composition: { fast: 1, medium: 2, slow: 2 },
            reasoning: "1 Fast + 2 Medium + 2 Slow — Clear slow inventory with attractive pricing",
            recommendedPrice: Math.round(unitPrice * 5 * 0.75), normalPrice: unitPrice * 5, discount: 25, expectedSales: "Medium", confidence: 78
          });
        }

        setAiBundles(dynamicBundles);
      } catch (err) {
        console.error("Error generating AI Bundles:", err);
      } finally {
        setIsLoadingAI(false);
      }
    }
    fetchAndGenerateAI();
  }, []);

  const [isSending, setIsSending] = useState(false);

  async function sendMessage() {
    if (!chatInput.trim() || isSending) return;
    const q = chatInput.trim();
    setChatInput("");

    const newUserMsg = { role: "user", content: q };
    const updatedMsgs = [...msgs, newUserMsg];
    setMsgs(updatedMsgs);
    setIsSending(true);

    try {
      const { data, error } = await supabase.functions.invoke('sales-assistant', {
        body: { messages: updatedMsgs.map(m => ({ role: m.role, content: m.content })) }
      });

      if (error) throw error;

      const replyText = data?.aiResponse || "ขออภัย เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง";
      setMsgs(prev => [...prev, { role: "assistant", content: replyText }]);
    } catch (err) {
      console.error("Sales Assistant error:", err);
      setMsgs(prev => [...prev, { role: "assistant", content: "ขออภัย เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง" }]);
    } finally {
      setIsSending(false);
    }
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

  // ฟังก์ชันสำหรับเลือก/ยกเลิกการเลือกสลากเข้า Bundle
  function toggleTicketSelection(ticketNumber) {
    setCustomBundle(prev => {
      const isSelected = prev.tickets.includes(ticketNumber);
      return {
        ...prev,
        tickets: isSelected 
          ? prev.tickets.filter(t => t !== ticketNumber) 
          : [...prev.tickets, ticketNumber]
      };
    });
  }

  // ฟังก์ชันสำหรับยืนยันการสร้าง Custom Bundle
  function handleCreateCustomBundle() {
    if (customBundle.tickets.length < 2) {
      alert("กรุณาเลือกสลากอย่างน้อย 2 ใบเพื่อจัด Bundle");
      return;
    }
    if (!customBundle.price || isNaN(customBundle.price)) {
      alert("กรุณาระบุราคา Bundle ให้ถูกต้อง");
      return;
    }

    // คำนวณองค์ประกอบ (Fast, Medium, Slow)
    let f = 0, m = 0, s = 0;
    customBundle.tickets.forEach(t => {
      const vel = stockVelocityMap[t] || 'medium';
      if (vel === 'fast') f++;
      else if (vel === 'slow') s++;
      else m++;
    });

    const originalPrice = customBundle.tickets.length * 80;
    const finalPrice = Number(customBundle.price);
    const discount = Math.round(((originalPrice - finalPrice) / originalPrice) * 100);

    const newBundle = {
      id: Date.now(),
      name: customBundle.name || "Custom Bundle",
      tickets: customBundle.tickets,
      composition: { fast: f, medium: m, slow: s },
      price: finalPrice,
      originalPrice: originalPrice,
      discount: discount,
      availableUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    };

    setSellerBundles(prev => [...prev, newBundle]);
    setShowCustomModal(false);
    setCustomBundle({ name: "", tickets: [], price: "" }); // Reset form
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
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowCustomModal(true)}
              className="bg-white border-2 border-purple-200 hover:border-purple-600 text-purple-700 px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1 shadow-sm">
              <Ic n="plus" s={14} /> สร้าง Bundle เอง
            </button>
            <div className="bg-purple-600 text-white px-3 py-2 rounded-xl text-xs font-black shadow-sm">POWERED BY AI</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {isLoadingAI ? (
            <div className="col-span-full py-10 text-center">
              <p className="text-sm font-bold text-purple-600 animate-pulse">🤖 AI is analyzing your live inventory to create smart bundles...</p>
            </div>
          ) : aiBundles.length === 0 ? (
            <div className="col-span-full py-10 text-center">
              <p className="text-sm font-bold text-neutral-500">Not enough varied stock (Fast/Medium/Slow) to generate smart bundles right now.</p>
            </div>
          ) : aiBundles.map(bundle => (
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

              {/* Included Numbers (ดึงสีสถานะ Fast/Slow จากสต็อกจริง) */}
              <div className="flex flex-wrap gap-1 mb-2.5">
                {bundle.tickets.map((t, i) => {
                  const vel = stockVelocityMap[t] || "medium";
                  return (
                    <span key={i} className={`text-[9px] font-mono font-black border rounded px-1.5 py-0.5 ${vel === "fast" ? "bg-green-50 border-green-200 text-green-800" : vel === "medium" ? "bg-blue-50 border-blue-200 text-blue-800" : "bg-red-50 border-red-200 text-red-800"}`}>{t}</span>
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

      {/* AI Sales Assistant Chat — redesigned */}
      <div className="bg-white rounded-2xl overflow-hidden" style={{ border: "1px solid #ede9fe", boxShadow: "0 4px 24px rgba(124,58,237,0.07)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "1px solid #ede9fe", background: "linear-gradient(to right, #f5f3ff, #fff)" }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base flex-shrink-0"
              style={{ background: "#7c3aed", boxShadow: "0 3px 10px rgba(124,58,237,0.3)" }}>
              💬
            </div>
            <div>
              <h3 className="text-base font-black text-neutral-900">AI Sales Assistant</h3>
              <p className="text-xs font-medium" style={{ color: "#7c3aed" }}>Pro MAX — Storytelling & Promotions</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full" style={{ border: "1px solid #bbf7d0", background: "#f0fdf4" }}>
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-semibold text-green-700">พร้อมใช้งาน</span>
            </div>
            <button onClick={() => setShowAI(v => !v)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-all">
              <Ic n={showAI ? "chevUp" : "chevDown"} s={18} />
            </button>
          </div>
        </div>

        {showAI && (
          <div className="p-5 space-y-4">

            {/* Welcome bubble — only on first load */}
            {msgs.length === 1 && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm flex-shrink-0 mt-0.5"
                  style={{ background: "#7c3aed" }}>🤖</div>
                <div className="flex-1 rounded-2xl rounded-tl-none p-4 text-sm text-neutral-700 leading-relaxed"
                  style={{ background: "#f5f3ff", border: "1px solid #ddd6fe" }}>
                  <p className="mb-3 font-medium">{msgs[0].content}</p>
                  <div className="bg-white rounded-xl p-3" style={{ border: "1px solid #ede9fe" }}>
                    <p className="text-xs font-bold mb-2" style={{ color: "#7c3aed" }}>💡 ตัวอย่างคำถาม — คลิกเพื่อใช้เลย</p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: "🎯 เชียร์เลข 67", q: "ช่วยคิดคำพูดเชียร์ขายเลข 67 หน่อย" },
                        { label: "🎯 ลูกค้าลังเล เลข 99", q: "ลูกค้าเดินมาดูเลข 99 ยึกยัก พูดไงดี" },
                        { label: "🎁 โปรโมชั่น เลข 13", q: "มีเลข 13 ค้างแผงเยอะมาก ขอวิธีพูดพร้อมโปรโมชั่น" },
                      ].map((ex, i) => (
                        <button key={i} onClick={() => setChatInput(ex.q)}
                          className="text-xs px-3 py-1.5 rounded-full transition-all hover:shadow-sm"
                          style={{
                            background: i < 2 ? "#f0fdf4" : "#f5f3ff",
                            border: `1px solid ${i < 2 ? "#bbf7d0" : "#ddd6fe"}`,
                            color: i < 2 ? "#166534" : "#5b21b6",
                          }}>
                          {ex.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Chat Messages */}
            {msgs.length > 1 && (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {msgs.map((msg, i) => {
                  if (i === 0) return null;
                  const isUser = msg.role === "user";
                  return (
                    <div key={i} className={`flex items-end gap-2 ${isUser ? "justify-end" : "justify-start"}`}>
                      {!isUser && (
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs flex-shrink-0"
                          style={{ background: "#7c3aed" }}>💡</div>
                      )}
                      <div className="rounded-2xl px-4 py-3 text-sm leading-relaxed max-w-[80%] whitespace-pre-line"
                        style={isUser
                          ? { background: "#7c3aed", color: "#fff", borderRadius: "16px 16px 4px 16px" }
                          : { background: "#f5f3ff", border: "1px solid #ddd6fe", color: "#1e293b", borderRadius: "16px 16px 16px 4px" }
                        }>
                        {!isUser && (
                          <div className="mb-1.5">
                            <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: "#7c3aed" }}>AI</span>
                          </div>
                        )}
                        {msg.content}
                      </div>
                    </div>
                  );
                })}
                {isSending && (
                  <div className="flex items-end gap-2 justify-start">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs flex-shrink-0"
                      style={{ background: "#7c3aed" }}>💡</div>
                    <div className="rounded-2xl px-4 py-3 text-sm"
                      style={{ background: "#f5f3ff", border: "1px solid #ddd6fe", borderRadius: "16px 16px 16px 4px" }}>
                      <div className="mb-1.5">
                        <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: "#7c3aed" }}>AI</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {[0,1,2].map(j => (
                          <span key={j} className="w-2 h-2 rounded-full animate-bounce"
                            style={{ background: "#c4b5fd", animationDelay: `${j * 0.15}s` }} />
                        ))}
                        <span className="text-xs text-neutral-400 ml-1">กำลังคิดประโยคขาย...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quick Questions */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Ic n="zap" s={13} c="text-neutral-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Quick Questions</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {SUGGESTED_QUESTIONS.map((q, i) => (
                  <button key={i} onClick={() => setChatInput(q)}
                    className="text-left text-xs font-semibold px-3 py-2 rounded-xl transition-all hover:shadow-sm text-neutral-700 hover:text-purple-700 bg-white hover:bg-purple-50"
                    style={{ border: "1px solid #ede9fe" }}>
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Area */}
            <div className="space-y-2">
              <textarea
                rows={2}
                placeholder="พิมพ์คำถามเพื่อให้ AI ช่วยแต่งประโยคขาย... (จำกัด 100 ตัวอักษร)"
                value={chatInput}
                maxLength={100}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                disabled={isSending}
                className="w-full px-4 py-3 rounded-xl text-sm text-neutral-800 resize-none outline-none transition-all disabled:opacity-50"
                style={{ fontFamily: "inherit", border: "1.5px solid #e2e8f0", lineHeight: 1.6 }}
                onFocus={e => { e.target.style.borderColor = "#8b5cf6"; e.target.style.boxShadow = "0 0 0 3px rgba(139,92,246,0.1)"; }}
                onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.boxShadow = "none"; }}
              />
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: chatInput.length >= 80 ? "#f97316" : "#94a3b8" }}>
                  {chatInput.length} / 100 • Shift+Enter ขึ้นบรรทัด
                </span>
                <div className="flex items-center gap-2">
                  {isSending && (
                    <div className="flex items-center gap-1.5">
                      <div className="w-3.5 h-3.5 rounded-full border-2 animate-spin"
                        style={{ borderColor: "#ddd6fe", borderTopColor: "#7c3aed" }} />
                      <span className="text-xs font-medium" style={{ color: "#7c3aed" }}>กำลังวิเคราะห์...</span>
                    </div>
                  )}
                  <button onClick={sendMessage}
                    disabled={isSending || !chatInput.trim()}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90"
                    style={{ background: "#7c3aed", boxShadow: "0 3px 12px rgba(124,58,237,0.3)" }}>
                    <Ic n="send" s={15} /> ส่ง
                  </button>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
      {/* Custom Bundle Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowCustomModal(false)}>
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 p-5 flex items-center justify-between">
              <h3 className="text-xl font-black text-white flex items-center gap-2">
                <Ic n="pkg" s={20} /> สร้าง Custom Bundle
              </h3>
              <button onClick={() => setShowCustomModal(false)} className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center text-white transition-colors">
                <Ic n="x" s={16} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 space-y-5">
              {/* ส่วนกรอกชื่อและราคา */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black text-neutral-500 uppercase tracking-widest mb-1.5 block">ชื่อ Bundle</label>
                  <input type="text" placeholder="เช่น โปรเคลียร์สต็อก" 
                    value={customBundle.name} onChange={e => setCustomBundle({...customBundle, name: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-neutral-200 focus:border-purple-500 rounded-xl text-sm font-bold outline-none transition-all" />
                </div>
                <div>
                  <label className="text-xs font-black text-neutral-500 uppercase tracking-widest mb-1.5 block">ราคาขายสุทธิ (฿)</label>
                  <input type="number" placeholder={`ราคาเต็ม ฿${customBundle.tickets.length * 80}`} 
                    value={customBundle.price} onChange={e => setCustomBundle({...customBundle, price: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-neutral-200 focus:border-purple-500 rounded-xl text-sm font-bold outline-none transition-all" />
                  <p className="text-[10px] text-purple-600 font-bold mt-1">ราคาเต็มรวม: ฿{customBundle.tickets.length * 80}</p>
                </div>
              </div>

              {/* ส่วนเลือกสลากจากสต็อก */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-black text-neutral-500 uppercase tracking-widest">เลือกสลากในสต็อก ({customBundle.tickets.length} ใบ)</label>
                </div>
                <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 max-h-60 overflow-y-auto">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {rawStock.map(stock => {
                      const isSelected = customBundle.tickets.includes(stock.ticket_number);
                      const vel = stock.velocity || 'medium';
                      return (
                        <button key={stock.ticket_number} onClick={() => toggleTicketSelection(stock.ticket_number)}
                          className={`p-2 border-2 rounded-xl text-center transition-all ${
                            isSelected ? "border-purple-600 bg-purple-50" : "border-neutral-200 bg-white hover:border-purple-300"
                          }`}>
                          <p className={`font-mono font-black text-sm ${isSelected ? "text-purple-700" : "text-neutral-700"}`}>{stock.ticket_number}</p>
                          <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-full mt-1 inline-block ${
                            vel === "fast" ? "bg-green-100 text-green-700" : vel === "slow" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"
                          }`}>
                            {vel.toUpperCase()} ({stock.available})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* ส่วนปุ่มกดยืนยัน */}
            <div className="p-5 border-t border-neutral-200 flex gap-3">
              <button onClick={() => setShowCustomModal(false)} className="flex-1 py-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl font-black text-sm transition-all">ยกเลิก</button>
              <button onClick={handleCreateCustomBundle} className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-200 transition-all">
                <Ic n="check" s={16} /> ยืนยันการสร้าง Bundle
              </button>
            </div>
          </div>
        </div>
      )}    

    </div>
  );
}


// ── USER PROFILE PANEL ──
function SellerProfilePanel({ onClose }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [editMode, setEditMode]   = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  
  // 1. ตั้งค่าสถานะเริ่มต้นเป็นค่าว่าง หรือ Loading
  const [profile, setProfile] = useState({
    name: "Loading...", shop: "Loading...",
    email: "", phone: "",
    lineId: "", handle: "", desc: "",
    tier: "bronze", created_at: ""
  });
  const [editForm, setEditForm] = useState({ ...profile });

  // 2. ดึงข้อมูลจริงจากตาราง seller_profiles เมื่อเปิด Panel
  useEffect(() => {
    async function fetchSellerProfile() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from('seller_profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) throw error;
        
        if (data) {
          const realProfile = {
            name: data.username || "Unknown", 
            shop: data.shop_name || "Unknown Shop",
            email: data.email || user.email, 
            phone: data.phone_number || "-",
            lineId: "@" + (data.shop_name ? data.shop_name.replace(/\s/g, '').toLowerCase() : "seller"), // จำลอง Line จากชื่อร้าน
            handle: "@" + (data.username ? data.username.replace(/\s/g, '').toLowerCase() : "seller"),
            desc: data.shop_description || "ไม่มีคำอธิบายร้านค้า",
            tier: data.seller_tier || "bronze",
            created_at: data.created_at || new Date().toISOString()
          };
          setProfile(realProfile);
          setEditForm(realProfile);
        }
      } catch (err) {
        console.error("Error fetching seller profile:", err);
      }
    }
    fetchSellerProfile();
  }, []);

  // 3. ฟังก์ชันบันทึกข้อมูลแก้ไขลงฐานข้อมูล Supabase
  async function handleSave() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('seller_profiles')
        .update({
          username: editForm.name,
          shop_name: editForm.shop,
          phone_number: editForm.phone,
          shop_description: editForm.desc
        })
        .eq('user_id', user.id);

      if (error) throw error;

      // ถ้าไม่มี Error ให้อัปเดต UI และโชว์แจ้งเตือน
      setProfile({ ...editForm });
      setEditMode(false);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    } catch (err) {
      console.error("Error updating seller profile:", err);
      alert("❌ เกิดข้อผิดพลาดในการอัปเดตข้อมูลร้านค้า");
    }
  }

  const TABS = [["overview","ภาพรวม"], ["payout","Payout"], ["shop","ข้อมูลร้านค้า"]];

const REV_STREAMS = [
  { label:"Marketplace Sales", pct:85, color:"bg-purple-500" },
  { label:"Premium Bundles",   pct:15, color:"bg-teal-500"   },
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
                  <span className="bg-yellow-400 text-yellow-900 text-[9px] font-black px-2 py-0.5 rounded-full">⭐ {profile.tier.toUpperCase()}</span>
<span className="text-white/60 text-xs">Seller · {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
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
                  { 
                    label: "Cash on Hand",   
                    value: `฿${FINANCIAL_SUMMARY.cashOnHand.toLocaleString()}`, 
                    bg: "bg-green-50",  border: "border-green-200",  vc: "text-green-800",  icon: "check"    
                  },
                  { 
                    label: "Pending Payout", 
                    value: `฿${FINANCIAL_SUMMARY.pendingRevenue.toLocaleString()}`, 
                    bg: "bg-blue-50",   border: "border-blue-200",   vc: "text-blue-800",   icon: "calendar" 
                  },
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
  
  // 1. กำหนดค่าเริ่มต้นเป็น Fallback เผื่อไว้
  const [profile, setProfile] = useState({
    name: "Somchai Thananon", email: "somchai.t@email.com",
    phone: "+66 81 234 5678", lineId: "@somchai_t",
    tier: "Gold Tier", memberSince: "January 2025"
  });
  const [editForm, setEditForm] = useState({ ...profile });
  const [cancelConfirmId, setCancelConfirmId] = useState(null);
  const [savedToast, setSavedToast] = useState(false);
  const [purchases, setPurchases]   = useState(null); // null = loading
  const [wins, setWins]             = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);

  // 2. เพิ่ม useEffect เพื่อดึงข้อมูลจริงเมื่อเปิด Panel นี้ขึ้นมา
  useEffect(() => {
    async function fetchPanelProfile() {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) return;

        const { data, error } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (data) {
          const userTier = data.kyc_level === 'BASIC' ? 'Bronze Tier' : 'Gold Tier';
          // ดึงเดือน/ปีที่สมัคร
          const memberDate = new Date(data.created_at || new Date()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

          const realProfile = {
            name: data.username || "Unknown User",
            email: data.email || user.email,
            phone: data.phone_number || "-",
            lineId: "@" + (data.username ? data.username.replace(/\s/g, '').toLowerCase() : "user"),
            tier: userTier,
            memberSince: memberDate
          };

          setProfile(realProfile);
          setEditForm(realProfile);
        }
      } catch (err) {
        console.error("Error fetching profile in UserProfilePanel:", err);
      }
    }

    async function fetchStats() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const [{ data: purchasesData }, { data: winsData }] = await Promise.all([
          supabase.from('purchases').select('*').eq('user_id', user.id),
          supabase.from('winning_history').select('*').eq('user_id', user.id)
        ]);
        setPurchases(purchasesData ?? []);
        setWins(winsData ?? []);
      } catch (err) {
        console.error("Error fetching stats:", err);
        setPurchases([]);
      } finally {
        setStatsLoading(false);
      }
    }

    if (!isSeller) {
      fetchPanelProfile();
      fetchStats();
    }
  }, [isSeller]);
  // Derived stats จาก real purchases + wins
  const totalTickets  = purchases?.length ?? 0;
  const totalSpent    = purchases?.reduce((s, p) => s + Number(p.price), 0) ?? 0;
  const totalWon      = wins?.reduce((s, w) => s + Number(w.prize_amount), 0) ?? 0;
  const roi           = totalSpent > 0
    ? (((totalWon - totalSpent) / totalSpent) * 100).toFixed(0)
    : '0';
  const roiLabel      = `${roi >= 0 ? '+' : ''}${roi}%`;

  if (isSeller) return <SellerProfilePanel onClose={onClose} />;

  const statusStyle = {
    pending: "bg-amber-50 text-amber-600 border border-amber-200",
    matched: "bg-green-50 text-green-600 border border-green-200",
    expired: "bg-neutral-100 text-neutral-400 border border-neutral-200",
  };
  const statusLabel = { pending: "⏳ รอจับคู่", matched: "✓ จับคู่แล้ว", expired: "หมดอายุ" };

  // 3. ฟังก์ชันบันทึกข้อมูล (อัปเดตไปที่ Supabase ด้วย)
  async function handleSaveProfile() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('user_profiles')
          .update({
            username: editForm.name,
            phone_number: editForm.phone
          })
          .eq('user_id', user.id);
      }
      
      setProfile({ ...editForm });
      setEditMode(false);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    } catch (err) {
      console.error("Error updating profile:", err);
      alert("เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    }
  }

  async function handleCancelReservation(id) {
  try {
    const { error } = await supabase
      .from('reservations')
      .update({ status: 'cancelled' })
      .eq('id', id);
    if (error) throw error;
    setReservations(rs => rs.filter(r => r.id !== id));
    setCancelConfirmId(null);
  } catch (err) {
    console.error("Error cancelling reservation:", err);
    alert("เกิดข้อผิดพลาดในการยกเลิก กรุณาลองใหม่อีกครั้ง");
  }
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
              <p className="font-black text-lg">{profile.name.split(" ")[0]} {profile.name.split(" ")[1]?.[0] || ''}.</p>
              <div className="flex items-center gap-2">
                <span className={`bg-yellow-400 text-yellow-900 text-[9px] font-black px-2 py-0.5 rounded-full`}>⭐ {profile.tier.split(' ')[0].toUpperCase()}</span>
                <span className="text-white/60 text-xs">{isSeller ? "Seller" : "Member"} · {profile.memberSince.split(' ')[1]}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center">
            <Ic n="x" s={16} c="text-white" />
          </button>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-3 border-b border-neutral-100">
          {[
              [statsLoading ? "..." : String(totalTickets),                            "ซื้อทั้งหมด"],
              [statsLoading ? "..." : `฿${totalWon.toLocaleString()}`,                "ชนะรวม"],
              [statsLoading ? "..." : roiLabel,                                        "ROI"],
            ].map(([v, l]) => (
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
                  { label: "ซื้อเดือนนี้", value: statsLoading ? '...' : purchases?.filter(p => {
                                const d = new Date(p.purchase_date);
                                const now = new Date();
                                return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
                              }).length ?? 0, icon: "cart", color: "text-blue-600", bg: "bg-blue-50"  },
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
                    { key: "email", label: "อีเมล",        type: "email", disabled: true }, // ไม่ให้แก้อีเมลตรงนี้
                    { key: "phone", label: "เบอร์โทร",     type: "tel" },
                    { key: "lineId",label: "Line ID",      type: "text" },
                  ].map(f => (
                    <div key={f.key}>
                      <p className="text-[10px] text-neutral-400 font-bold mb-1">{f.label}</p>
                      {editMode && !f.disabled
                        ? <input
                            type={f.type}
                            value={editForm[f.key]}
                            onChange={e => setEditForm(p => ({ ...p, [f.key]: e.target.value }))}
                            className="w-full px-3 py-2 border-2 border-neutral-200 focus:border-red-400 rounded-lg text-sm font-bold outline-none transition-all"
                          />
                        : <p className={`text-sm font-bold ${f.disabled && editMode ? 'text-neutral-400' : 'text-neutral-800'}`}>{profile[f.key]}</p>
                      }
                    </div>
                  ))}
                 {/* Non-editable */}
                  <div>
                    <p className="text-[10px] text-neutral-400 font-bold mb-1">Seller Tier</p>
                    <p className="text-sm font-bold text-neutral-800 capitalize">
                      {profile.seller_tier} Seller · สมัครเมื่อ {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </p>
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
              <p className="text-xs font-black text-neutral-500 uppercase tracking-widest">ประวัติการซื้อ ({purchases === null ? '...' : (purchases?.length ?? 0)} รายการ)</p>
              {purchaseHistory.length === 0 && (
                <div className="text-center py-10 text-neutral-400">
                  <Ic n="ticket" s={32} c="text-neutral-200 mx-auto mb-3" />
                  <p className="font-bold text-sm">ยังไม่มีประวัติการซื้อ</p>
                </div>
              )}
              {purchases === null ? (
  // Loading
  [...Array(3)].map((_, i) => (
    <div key={i} className="h-16 bg-neutral-100 rounded-xl animate-pulse" />
  ))
) : purchases.length === 0 ? null : (
  [...purchases]
    .sort((a, b) => new Date(b.purchase_date) - new Date(a.purchase_date))
    .map((p, i) => {
      const wonEntry = wins.find(w => w.ticket_number === p.ticket_number);
      const result   = wonEntry ? 'won' : 'none';
      return (
        <div key={i} className="bg-white border border-neutral-200 rounded-xl p-4 flex items-center gap-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            result === 'won' ? "bg-green-100" : "bg-neutral-100"
          }`}>
            <Ic n={result === 'won' ? "trophy" : "ticket"} s={20}
              c={result === 'won' ? "text-green-600" : "text-neutral-400"} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-black font-mono text-base text-neutral-900">{p.ticket_number}</p>
            <p className="text-[10px] text-neutral-400">
              {new Date(p.purchase_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          <div className="text-right shrink-0">
            {result === 'won'
              ? <p className="text-sm font-black text-green-600">+฿{Number(wonEntry.prize_amount).toLocaleString()}</p>
              : <p className="text-sm font-black text-neutral-300">ไม่ถูก</p>
            }
            <p className="text-[10px] text-neutral-400 mt-0.5">ซื้อ ฿{Number(p.price).toLocaleString()}</p>
          </div>
        </div>
      );
    }))} 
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
  const [mode, setMode] = useState("select"); // select | member | seller
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // State สำหรับเก็บข้อมูลสายมู
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [faith, setFaith] = useState("ganesha");
  const [customFaith, setCustomFaith] = useState(""); // สำหรับพิมพ์องค์ความศรัทธาเอง
  const [dreamStyle, setDreamStyle] = useState("THAI_TRADITIONAL");
  // Seller-specific register fields
  const [shopName, setShopName] = useState("");
  const [shopDescription, setShopDescription] = useState("");

  const DEMO = {
    member: { email: "member@lottophy.com", password: "password123" },
    seller: { email: "seller@lottophy.com", password: "password123" },
  };

  async function handleAuth(role, isSignUp) {
    if (!email || !password) {
      setError("กรุณากรอกอีเมลและรหัสผ่าน");
      return;
    }
    
    // ตรวจสอบข้อมูลโหมดสมัครสมาชิก
    if (isSignUp) {
  if (role === "seller") {
    if (!shopName || !username || !phone) {
      setError("กรุณากรอกข้อมูลร้านค้าให้ครบถ้วน");
      return;
    }
  } else {
    if (!username || !phone || !birthDate) {
      setError("กรุณากรอกข้อมูลส่วนตัวให้ครบถ้วนเพื่อสมัครสมาชิก");
      return;
      }
    if (faith === "other" && !customFaith.trim()) {
      setError("กรุณาระบุองค์ความศรัทธาของคุณ");
      return;
      }
    }
  }

    setError("");
    setLoading(true);
    try {
      if (isSignUp) {
        // 1. สร้างบัญชีผู้ใช้ในระบบ Auth
        const { data: authData, error: signUpError } = await supabase.auth.signUp({ email, password });
        if (signUpError) throw signUpError;

        if (role === "seller") {
          // 2a. Insert seller_profiles
          const { error: dbError } = await supabase
            .from('seller_profiles')
            .insert([{
              user_id:          authData.user.id,
              shop_name:        shopName,
              username:         username,
              email:            email,
              phone_number:     phone,
              shop_description: shopDescription,
              seller_tier:      'bronze',
              is_verified:      false,
            }]);
          if (dbError) throw dbError;
          alert("🏪 สมัครร้านค้าสำเร็จ! กรุณาเข้าสู่ระบบเพื่อเริ่มจัดการร้านค้า");
        } else {
          // 2b. Insert user_profiles (member เดิม)
          const finalFaith = faith === "other" ? customFaith.trim() : faith;
          const { error: dbError } = await supabase
            .from('user_profiles')
            .insert([{
              user_id:                   authData.user.id,
              username:                  username,
              phone_number:              phone,
              email:                     email,
              profile_image_url:         `https://api.dicebear.com/7.x/avataaars/svg?seed=${authData.user.id}`,
              is_verified:               true,
              kyc_level:                 "BASIC",
              birth_date:                birthDate,
              zodiac_sign:               "ARIES",
              lucky_elements:            { element: "fire", lucky_color: "red", unlucky_color: "black" },
              faith_interests:           { primary: finalFaith, others: [] },
              dream_interpretation_style: dreamStyle
            }]);
          if (dbError) throw dbError;
          alert("🎉 สมัครสมาชิกและผูกดวงสำเร็จ! กรุณากดปุ่มเข้าสู่ระบบอีกครั้งเพื่อเริ่มต้นใช้งาน");
        }setIsSignUpMode(false);} else {
        // 3. กรณีเข้าสู่ระบบ (Login)
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        onLogin(role); 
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
          {mode === "select" && (
            <div className="p-8">
              <h2 className="text-2xl font-black text-neutral-900 text-center mb-2">เข้าสู่ระบบ</h2>
              <p className="text-sm text-neutral-500 text-center mb-8">เลือกประเภทบัญชีของคุณ</p>
              <div className="grid grid-cols-2 gap-4">
                <button onClick={() => { setMode("member"); setEmail(""); setPassword(""); setError(""); setIsSignUpMode(false); }} className="group flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-neutral-200 hover:border-red-400 hover:bg-red-50 transition-all">
                  <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-200 group-hover:scale-105 transition-transform"><span className="text-3xl">🎟️</span></div>
                  <div className="text-center"><p className="font-black text-neutral-900 text-sm">Member</p><p className="text-[10px] text-neutral-500 mt-0.5">ซื้อล็อตเตอรี่</p></div>
                </button>
                <button onClick={() => { setMode("seller"); setEmail(""); setPassword(""); setError(""); setIsSignUpMode(false); }} className="group flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-neutral-200 hover:border-purple-400 hover:bg-purple-50 transition-all">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-200 group-hover:scale-105 transition-transform"><span className="text-3xl">🏪</span></div>
                  <div className="text-center"><p className="font-black text-neutral-900 text-sm">Seller</p><p className="text-[10px] text-neutral-500 mt-0.5">จัดการร้านค้า</p></div>
                </button>
              </div>
              <div className="mt-8 space-y-2.5">
                {[ { icon:"🤖", text:"AI วิเคราะห์เลขเด็ดจากหลายแหล่ง" }, { icon:"🔔", text:"แจ้งเตือนผลรางวัลและ Hot Numbers" }, { icon:"📊", text:"วิเคราะห์สถิติส่วนตัว Personal Insights" } ].map((f, i) => (
                  <div key={i} className="flex items-center gap-3 bg-neutral-50 rounded-xl p-3"><span className="text-lg">{f.icon}</span><p className="text-xs font-bold text-neutral-700">{f.text}</p></div>
                ))}
              </div>
            </div>
          )}

          {(mode === "member" || mode === "seller") && (() => {
            const isSell = mode === "seller";
            const accent = isSell ? "from-purple-600 to-purple-700" : "from-red-600 to-red-700";
            const border = isSell ? "border-purple-400 focus:border-purple-500" : "border-red-300 focus:border-red-500";
            const btn    = isSell ? "bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 shadow-purple-200" : "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 shadow-red-200";
            return (
              <>
                <div className={`bg-gradient-to-r ${accent} p-6 text-white`}>
                  <button onClick={() => { setMode("select"); setIsSignUpMode(false); }} className="flex items-center gap-1.5 text-white/70 hover:text-white text-xs font-bold mb-4 transition-colors"><Ic n="chevL" s={14} /> กลับ</button>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl">{isSell ? "🏪" : "🎟️"}</div>
                    <div>
                      <h2 className="text-xl font-black">{isSignUpMode ? (isSell ? "Seller Register" : "Member Register") : (isSell ? "Seller Login" : "Member Login")}</h2>
                      <p className="text-white/70 text-xs">{isSignUpMode ? "กรอกข้อมูลเพื่อรับสิทธิพิเศษ" : (isSell ? "จัดการสต็อกและรายได้" : "ซื้อ จอง และติดตามผล")}</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-4">


                  {isSignUpMode && (
  <>
    {isSell ? (
      // ── Seller Register Fields ──
      <>
        <div>
          <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">ชื่อร้านค้า *</p>
          <input type="text" value={shopName} onChange={e => setShopName(e.target.value)} placeholder="เช่น ร้านหวยดีมีโชค" className={`w-full px-4 py-3 border-2 ${border} rounded-xl text-sm font-bold outline-none transition-all`} />
        </div>
        <div>
          <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">ชื่อผู้ดูแลร้าน *</p>
          <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="เช่น สมชาย ใจดี" className={`w-full px-4 py-3 border-2 ${border} rounded-xl text-sm font-bold outline-none transition-all`} />
        </div>
        <div>
          <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">เบอร์โทรศัพท์ *</p>
          <input type="tel" value={phone} maxLength={10} onChange={e => setPhone(e.target.value.replace(/\D/g, ""))} placeholder="080xxxxxxx" className={`w-full px-4 py-3 border-2 ${border} rounded-xl text-sm font-bold outline-none transition-all`} />
        </div>
        <div>
          <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">คำอธิบายร้าน</p>
          <textarea value={shopDescription} onChange={e => setShopDescription(e.target.value)} placeholder="เช่น จำหน่ายหวยทุกงวด มีเลขเด็ดแนะนำ" rows={3} className={`w-full px-4 py-3 border-2 ${border} rounded-xl text-sm font-bold outline-none transition-all resize-none`} />
        </div>
      </>
    ) : (
      // ── Member Register Fields (เดิม ไม่ต้องแก้) ──
      <>
        <div>
          <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">ชื่อ-นามสกุล</p>
          <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="เช่น ปิติ ยินดี" className={`w-full px-4 py-3 border-2 ${border} rounded-xl text-sm font-bold outline-none transition-all`} />
        </div>
        <div>
          <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">เบอร์โทรศัพท์</p>
          <input type="tel" value={phone} maxLength={10} onChange={e => setPhone(e.target.value.replace(/\D/g, ""))} placeholder="080xxxxxxx" className={`w-full px-4 py-3 border-2 ${border} rounded-xl text-sm font-bold outline-none transition-all`} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">วันเกิด</p>
            <input type="date" value={birthDate} onChange={e => setBirthDate(e.target.value)} className={`w-full px-4 py-3 border-2 ${border} rounded-xl text-sm font-bold outline-none transition-all`} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">องค์ความศรัทธา</p>
            <select value={faith} onChange={e => { setFaith(e.target.value); if (e.target.value !== "other") setCustomFaith(""); }} className={`w-full px-4 py-3 border-2 ${border} rounded-xl text-sm font-bold outline-none transition-all bg-white`}>
              <option value="ganesha">พระพิฆเนศ</option>
              <option value="naga">พญานาค</option>
              <option value="tao_ves">ท้าวเวสสุวรรณ</option>
              <option value="other">อื่นๆ (โปรดระบุ)</option>
            </select>
            {faith === "other" && (
              <div className="mt-2">
                <input type="text" value={customFaith} onChange={e => setCustomFaith(e.target.value)} placeholder="เพิ่มความศรัทธาของคุณ..." className={`w-full px-4 py-3 border-2 ${border} rounded-xl text-sm font-bold outline-none transition-all bg-neutral-50 focus:bg-white`} />
              </div>
            )}
          </div>
          <div>
            <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">ตำราทำนายฝัน</p>
            <select value={dreamStyle} onChange={e => setDreamStyle(e.target.value)} className={`w-full px-4 py-3 border-2 ${border} rounded-xl text-sm font-bold outline-none transition-all bg-white`}>
              <option value="THAI_TRADITIONAL">ตำราไทยโบราณ</option>
              <option value="CHINESE">ตำราจีน</option>
              <option value="PSYCHOLOGY">จิตวิทยา</option>
            </select>
          </div>
        </div>
      </>
    )}
  </>
)}
                  <div>
                    <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">อีเมล</p>
                    <input type="email" value={email} onChange={e => { setEmail(e.target.value); setError(""); }} placeholder="your@email.com" className={`w-full px-4 py-3 border-2 ${border} rounded-xl text-sm font-bold outline-none transition-all`} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">รหัสผ่าน</p>
                    <input type="password" value={password} onChange={e => { setPassword(e.target.value); setError(""); }} placeholder="••••••••" onKeyDown={e => e.key === "Enter" && handleAuth(mode, isSignUpMode)} className={`w-full px-4 py-3 border-2 ${border} rounded-xl text-sm font-bold outline-none transition-all`} />
                  </div>

                  {error && (
                    <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3">
                      <Ic n="info" s={14} c="text-red-500 shrink-0 mt-0.5" />
                      <p className="text-xs text-red-700 font-bold">{error}</p>
                    </div>
                  )}

                  <button onClick={() => handleAuth(mode, isSignUpMode)} disabled={loading} className={`w-full py-3.5 rounded-xl font-black text-white text-sm shadow-lg transition-all ${btn} ${loading ? "opacity-70 cursor-not-allowed" : ""}`}>
                    {loading ? "กำลังดำเนินการ..." : isSignUpMode ? "สมัครสมาชิก" : `เข้าสู่ระบบ ${isSell ? "Seller" : "Member"}`}
                  </button>

                  <p className="text-center text-[10px] text-neutral-400 mt-4">
                    {isSignUpMode ? "มีบัญชีอยู่แล้ว?" : "ยังไม่มีบัญชี?"}
                    <button onClick={() => { setIsSignUpMode(!isSignUpMode); setError(""); }} disabled={loading} className={`font-black hover:underline ml-1 ${isSell ? "text-purple-600" : "text-red-600"}`}>
                      {isSignUpMode ? "เข้าสู่ระบบเลย" : "คลิกเพื่อสมัครสมาชิก"}
                    </button>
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
  const [latestDraw, setLatestDraw] = useState(null); // null = loading
  useEffect(() => {
    async function fetchLatestDraw() {
      try {
        const { data, error } = await supabase
          .from('history_prize_1')
          .select('dd, mm, yyyy, prize_1st, prize_2digit_top, prize_2digit_bottom, prize_3digit_top, prize_3digit_front, prize_3digit_front2, prize_3digit_back, prize_3digit_back2');
        if (error) throw error;
        // sort client-side เพราะ Supabase ไม่รองรับ .order() กับ column ชื่อ uppercase
        const latest = (data ?? []).sort((a, b) =>
          new Date(`${b.yyyy}-${b.mm}-${b.dd}`) - new Date(`${a.yyyy}-${a.mm}-${a.dd}`)
        )[0];
        if (!latest) return;
        setLatestDraw({
          date:            new Date(`${latest.yyyy}-${latest.mm}-${latest.dd}`)
                             .toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          firstPrize:      latest.prize_1st,
          twoDigits:       latest.prize_2digit_top,
          twoDigitsTop:    latest.prize_2digit_top,
          twoDigitsBottom: latest.prize_2digit_bottom,
          threeDigitTop:   latest.prize_3digit_top,
          threeDigits: [
            latest.prize_3digit_front,
            latest.prize_3digit_front2,
            latest.prize_3digit_back,
            latest.prize_3digit_back2,
          ],
          prizePool: '฿6,000,000',
        });
      } catch (err) {
        console.error("Error fetching latest draw:", err);
      }
    }
    fetchLatestDraw();
  }, []);
  const [activePage, setActivePage] = useState("marketplace");
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showProfile, setShowProfile] = useState(false);
  const [showChurnPopup, setShowChurnPopup] = useState(false);

  // Supabase Auth Listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        supabase
          .from('seller_profiles')
          .select('id')
          .eq('user_id', session.user.id)
          .limit(1)
          .maybeSingle()
          .then(({ data }) => setUserRole(data ? 'seller' : 'member'));
      } else {
        setUserRole('member');
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  // ── Churn Retention Popup: แสดงทุกครั้งที่ login ──
  useEffect(() => {
    if (session?.user?.id === "2b93e2e4-2799-417d-8a34-fff3c3ed63a3") {
      setShowChurnPopup(true);
    } else {
      setShowChurnPopup(false);
    }
  }, [session]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setActivePage("marketplace"); // รีเซ็ตหน้ากลับไปเริ่มต้น
  };

  const [notifications, setNotifications] = useState([]);

  // เพิ่ม useEffect เพื่อแยกการแจ้งเตือนระหว่าง Seller และ Member
  useEffect(() => {
    if (userRole === "seller") {
      setNotifications([
        { id:1, type:"reservation", read:false, time:"10 นาทีที่แล้ว",  title:"💰 ยอดขายใหม่เข้าแล้ว!",   body:"คุณเพิ่งขายเลข 428604 ได้ 2 ใบ รับยอดเงิน ฿160 เข้า Wallet" },
        { id:2, type:"hotNumber",   read:false, time:"1 ชั่วโมงที่แล้ว", title:"⚠️ สต็อกใกล้หมด!",       body:"เลข 112233 เหลือในสต็อกเพียง 8 ใบ แนะนำให้เติมสต็อกเพื่อรับโอกาสขาย" },
        { id:3, type:"reservation", read:true,  time:"3 ชั่วโมงที่แล้ว", title:"✅ ลูกค้ายืนยันการจอง",    body:"มีลูกค้ายืนยันและชำระมัดจำสำหรับการจองเลขรูปแบบ ??42?? แล้ว" },
        { id:4, type:"nextDraw",    read:true,  time:"1 วันที่แล้ว",    title:"💡 AI แนะนำการจัด Bundle", body:"ระบบ AI เสนอให้จัด Bundle เลข 923456 เพื่อเร่งระบายสต็อกคงค้าง" },
      ]);
    } else {
      setNotifications([
        { id:1, type:"reservation", read:false, time:"2 นาทีที่แล้ว",  title:"จองสำเร็จ! 🎉",              body:"จองเลข ??42?? งวด 1 เม.ย. 2569 เรียบร้อยแล้ว ชำระมัดจำ ฿40 แล้ว" },
        { id:2, type:"result",      read:false, time:"1 ชั่วโมงที่แล้ว", title:"ผลรางวัลงวด 16 มี.ค. 2569",  body:"เลข 428604 — ถูกรางวัล 2 ตัวท้าย ฿2,000 🏆 ยินดีด้วย!" },
        { id:3, type:"result",      read:false, time:"1 ชั่วโมงที่แล้ว", title:"ผลรางวัลงวด 16 มี.ค. 2569",  body:"เลข 112233 — ไม่ถูกรางวัล 😢 ลองใหม่งวดหน้านะ" },
        { id:4, type:"hotNumber",   read:true,  time:"3 ชั่วโมงที่แล้ว", title:"🔥 Hot Number Alert",         body:"เลข 888888 กำลังเป็นที่นิยม match score 96% — มีเหลือแค่ 3 ใบ!" },
        { id:5, type:"nextDraw",    read:true,  time:"6 ชั่วโมงที่แล้ว", title:"⏰ งวดถัดไปใกล้มาแล้ว",      body:"งวดที่ 1 เมษายน 2569 อีก 13 วัน อย่าลืมซื้อหวยก่อนหมดเขต!" },
        { id:6, type:"hotNumber",   read:true,  time:"1 วันที่แล้ว",     title:"🔥 Hot Number Alert",         body:"เลข 159231 trending จาก Ai Mae Nam Nueng ราคา ฿80" },
      ]);
    }
  }, [userRole]);
  // ── Shared state: favs + reservations เชื่อมกัน ──
  const [favs, setFavs] = useState(FAVORITES);
  const [reservations, setReservations] = useState([]);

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
  const [purchaseHistory, setPurchaseHistory] = useState([]);
  // Fetch reservations จาก DB เมื่อ login แล้ว
useEffect(() => {
  if (!session?.user) return; // ยังไม่ login
  async function fetchReservations() {
    try {
      const user = session?.user;  // ใช้ session ที่มีอยู่แล้ว แทนการเรียก getUser() ซ้ำ เพื่อป้องกัน NavigatorLockAcquireTimeoutError
      if (!user) return;
      const { data, error } = await supabase
        .from('reservations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      // map snake_case → camelCase ให้ตรงกับ component เดิม
      setReservations((data ?? []).map(r => ({
        id:              r.id,
        pattern:         r.pattern,
        locked:          [],
        draw:            r.draw,
        qty:             r.qty,
        autoRenew:       r.auto_renew,
        status:          r.status,
        created:         new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        fromFavId:       r.from_fav_id ?? null,
        favName:         r.fav_name ?? null,
        depositPaid:     Number(r.deposit_paid),
        remainingAmount: Number(r.remaining_amount),
        paymentStatus:   r.payment_status,
      })));
    } catch (err) {
      console.error("Error fetching reservations:", err);
    }
  }
  fetchReservations();
  }, [session]);

  function addToCart(number, price, type) { setCart(c => [...c, { number, price, type }]); }
  function removeFromCart(i) { setCart(c => c.filter((_, j) => j !== i)); }
  async function onCheckoutSuccess(items) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const rows = items.map(item => ({
        user_id:       user.id,
        ticket_number: String(item.number).slice(0, 6),
        purchase_date: new Date().toISOString(),
        price:         item.price,
      }));

      const { error } = await supabase.from('purchases').insert(rows);
      if (error) throw error;
    } catch (err) {
      console.error("Checkout insert error:", JSON.stringify(err), err?.message, err?.code, err?.details);
      alert("เกิดข้อผิดพลาดในการบันทึกการซื้อ กรุณาลองใหม่");
      return;
    }
    setCart([]);
    setShowCart(false);
  }

  async function onConfirmReservation({ pattern, draw, qty, autoRenew, depositPaid, remainingAmount }) {
  const today = new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
  const deposit = depositPaid || qty * 20;
  const remaining = remainingAmount || qty * 60;

  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from('reservations')
      .insert([{
        user_id:          user.id,
        pattern:          pattern,
        draw:             draw,
        qty:              qty,
        auto_renew:       autoRenew ?? false,
        status:           'pending',
        payment_status:   'deposit_paid',
        deposit_paid:     deposit,
        remaining_amount: remaining,
      }])
      .select()
      .single();

    if (error) throw error;

    // เพิ่มลง local state โดยใช้ id จาก DB จริง
    setReservations(rs => [{
      id:              data.id,
      pattern:         data.pattern,
      locked:          [],
      draw:            data.draw,
      qty:             data.qty,
      autoRenew:       data.auto_renew,
      status:          data.status,
      created:         today,
      fromFavId:       null,
      depositPaid:     Number(data.deposit_paid),
      remainingAmount: Number(data.remaining_amount),
      paymentStatus:   data.payment_status,
    }, ...rs]);

  } catch (err) {
    console.error("Error saving reservation:", err);
    alert("เกิดข้อผิดพลาดในการจอง กรุณาลองใหม่อีกครั้ง");
    return; // ไม่ push notification ถ้า insert ไม่สำเร็จ
  }

  setNotifications(ns => [{
    id: Date.now(),
    type: "reservation",
    read: false,
    time: "เมื่อกี้",
    title: "จองสำเร็จ! 🎉",
    body: `จองเลข ${pattern} ${draw} จำนวน ${qty} ใบ ชำระมัดจำ ฿${deposit} แล้ว`,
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
      case "marketplace": return <PageMarketplace addToCart={addToCart} role={userRole} onConfirmReservation={onConfirmReservation} latestDraw={latestDraw}/>;
      case "social": return <PageSocial addToCart={addToCart} cart={cart} />;
      case "history": return <PageHistory />;
      case "insights": return <PersonalInsights addToCart={addToCart} />;
      case "inventory": return <PageInventory />;
      case "financial": return <PageFinancial />;
      case "seller_ai": return <PageSellerAI />;
      default: return <PageMarketplace addToCart={addToCart} role={userRole} onConfirmReservation={onConfirmReservation} latestDraw={latestDraw} />;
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

              {/* ซ่อนปุ่มตะกร้าสินค้าหากเป็น Seller */}
              {!isSeller && (
                <button onClick={() => setShowCart(true)} className="relative flex items-center gap-2 bg-neutral-900 hover:bg-neutral-800 text-white px-4 py-2 rounded-xl font-black text-sm transition-all">
                  <Ic n="cart" s={18} /><span className="hidden sm:inline">Cart</span>
                  {cartCount > 0 && <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center text-[10px] font-black">{cartCount}</div>}
                </button>
              )}
            </div>
          </div>
        </header>
        <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
          {renderPage()}
        </main>
      </div>

      {showCart && <CartSidebar cart={cart} onRemove={removeFromCart} onClose={() => setShowCart(false)} onCheckoutSuccess={onCheckoutSuccess} />}
      {showProfile && <UserProfilePanel onClose={() => setShowProfile(false)} isSeller={isSeller} purchaseHistory={purchaseHistory} reservations={reservations} setReservations={setReservations} />}
      {showChurnPopup && (
        <ChurnRetentionPopup
          userId={session?.user?.id}
          onClose={() => setShowChurnPopup(false)}
        />
      )}
    </div>
  );
}