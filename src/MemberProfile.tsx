import React, { useState, useEffect } from 'react';
import { 
  Trophy, 
  Calendar, 
  History, 
  ShoppingBag,
  Bell,
  Clock,
  Award,
  TrendingUp,
  TrendingDown,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Heart,
  MapPin,
  Briefcase,
  Mail,
  Phone,
  Gift,
  Zap,
  Target,
  Star,
  CheckCircle2,
  X,
  Crown,
  Lock
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis,
  Tooltip 
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

// Mock data (ใช้เป็น Fallback กรณีที่ยังไม่มีข้อมูลจริงส่งมา)
const MEMBER_DATA = {
  name: 'Somchai Thananon',
  tier: 'Gold', 
  memberSince: 'January 2024',
  lifetimeTickets: 342,
  avatar: 'https://images.unsplash.com/photo-1738566061505-556830f8b8f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhc2lhbiUyMG1hbiUyMHByb2Zlc3Npb25hbCUyMHBvcnRyYWl0fGVufDF8fHx8MTc3NTgxODE3OXww&ixlib=rb-4.1.0&q=80&w=1080',
  totalWins: 8,
  bestPrize: 12500,
  totalSpent: 42000,
  totalWon: 98500,
  netProfit: 56500
};

const LUCKY_NUMBERS = [
  { number: '42', frequency: 28, percentage: 100 },
  { number: '17', frequency: 24, percentage: 86 },
  { number: '88', frequency: 21, percentage: 75 },
  { number: '123', frequency: 19, percentage: 68 },
  { number: '777', frequency: 15, percentage: 54 }
];

const RECENT_WINS = [
  { date: 'Mar 16, 2026', numbers: '534782', prize: 2000, category: '6-Digit' },
  { date: 'Mar 01, 2026', numbers: '428', prize: 4000, category: '3-Digit Front' },
  { date: 'Feb 01, 2026', numbers: '112233', prize: 40000, category: '6-Digit' },
];

const RECENT_ACTIVITY = [
  { date: 'Mar 16, 2026', numbers: '534782', type: '6-Digit', status: 'Purchased', amount: '฿80', source: 'Bundle Lot2' },
  { date: 'Mar 01, 2026', numbers: '428604', type: '6-Digit', status: 'Purchased', amount: '฿80', source: 'Marketplace' },
  { date: 'Feb 16, 2026', numbers: '88', type: '2-Digit', status: 'Purchased', amount: '฿80', source: 'AI Smart Pick' },
  { date: 'Feb 01, 2026', numbers: '112233', type: '6-Digit', status: 'Purchased', amount: '฿80', source: 'Hot Numbers' },
  { date: 'Jan 16, 2026', numbers: '777', type: '3-Digit Last', status: 'Purchased', amount: '฿80', source: 'Bundle Lot1' },
];

const MONTHLY_STATS = {
  ticketsPurchased: 24,
  totalSpent: 1920,
  mostPurchasedType: '6-Digit',
  favoriteSource: 'Marketplace',
  drawsParticipated: 6
};

function ImageWithFallback(props: any) {
  const [didError, setDidError] = useState(false);
  const { src, alt, style, className, ...rest } = props;

  return didError ? (
    <div
      className={`inline-block bg-neutral-100 text-center align-middle ${className ?? ''}`}
      style={style}
    >
      <div className="flex items-center justify-center w-full h-full">
        <img 
          src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg==" 
          alt="Error loading image" 
          {...rest} 
          data-original-url={src} 
        />
      </div>
    </div>
  ) : (
    <img 
      src={src} 
      alt={alt} 
      className={className} 
      style={style} 
      {...rest} 
      onError={() => setDidError(true)} 
    />
  );
}

export function MemberProfile({ 
  addToCart,
  userProfile,
  realStats,
  purchasesData,
  winsData,
  isPremium,
  onUpgrade,
}: { 
  addToCart?: (number: string, price: number, type: string) => void,
  userProfile?: any,
  realStats?: any,
  purchasesData?: any[] | null,   // null = ยังโหลดไม่เสร็จ, [] = โหลดแล้วแต่ไม่มีข้อมูล
  winsData?: any[] | null,        // null = ยังโหลดไม่เสร็จ, [] = โหลดแล้วแต่ไม่มีข้อมูล
  isPremium?: boolean,
  onUpgrade?: () => void,
}) {
  const [isMounted, setIsMounted] = useState(false);

  // ── DERIVED DATA FROM REAL PROPS ──
  // null = กำลังโหลด, [] = โหลดแล้วไม่มีข้อมูล
  const isLoadingPurchases = purchasesData === null || purchasesData === undefined;
  const isLoadingWins = winsData === null || winsData === undefined;
  const purchases = purchasesData ?? [];
  const wins = winsData ?? [];

  // Win Summary
  const totalWinsCount = wins.length;
  const bestPrize = wins.reduce((max: number, w: any) => Math.max(max, Number(w.prize_amount)), 0);
  const totalWonAmount = wins.reduce((sum: number, w: any) => sum + Number(w.prize_amount), 0);

  // Lucky Numbers: สกัดจาก winning_history เท่านั้น ไม่ fallback mock
  const luckyNumbers = (() => {
    if (isLoadingWins) return null; // ยังโหลดอยู่
    if (wins.length === 0) return []; // โหลดแล้วแต่ไม่เคยถูกรางวัล
    const freq: Record<string, number> = {};
    wins.forEach((w: any) => {
      const t = String(w.ticket_number);
      const two = t.length >= 2 ? t.slice(-2) : t;
      const threeFront = t.length >= 3 ? t.slice(0, 3) : null;
      const threeBack = t.length >= 3 ? t.slice(-3) : null;
      [two, threeFront, threeBack].filter(Boolean).forEach(n => {
        freq[n!] = (freq[n!] || 0) + 1;
      });
    });
    const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const maxFreq = sorted[0]?.[1] || 1;
    return sorted.map(([number, frequency]) => ({
      number,
      frequency,
      percentage: Math.round((frequency / maxFreq) * 100)
    }));
  })();

  // Monthly Summary: คำนวณเดือนปัจจุบัน ไม่ fallback mock
  const now = new Date();
  const currentMonthLabel = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const monthlyPurchases = isLoadingPurchases ? null : purchases.filter((p: any) => {
    const d = new Date(p.purchase_date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const monthlyStats = (() => {
    if (monthlyPurchases === null) return null; // ยังโหลดอยู่
    if (monthlyPurchases.length === 0) return null; // ไม่มีข้อมูลเดือนนี้
    const freq: Record<string, number> = {};
    monthlyPurchases.forEach((p: any) => { freq[p.category] = (freq[p.category] || 0) + 1; });
    const allFreq: Record<string, number> = {};
    purchases.forEach((p: any) => { allFreq[p.category] = (allFreq[p.category] || 0) + 1; });
    const drawDates = new Set(monthlyPurchases.map((p: any) => new Date(p.purchase_date).toLocaleDateString()));
    return {
      ticketsPurchased: monthlyPurchases.length,
      totalSpent: monthlyPurchases.reduce((s: number, p: any) => s + Number(p.price), 0),
      mostPurchasedType: Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] || '-',
      favoriteSource: Object.entries(allFreq).sort((a, b) => b[1] - a[1])[0]?.[0] || '-',
      drawsParticipated: drawDates.size
    };
  })();

  // Recent Activity: 5 รายการล่าสุดจาก purchases ไม่ fallback mock
  const recentActivity = (() => {
    if (isLoadingPurchases) return null; // ยังโหลดอยู่
    if (purchases.length === 0) return []; // โหลดแล้วไม่มีข้อมูล
    return [...purchases]
      .sort((a: any, b: any) => new Date(b.purchase_date).getTime() - new Date(a.purchase_date).getTime())
      .slice(0, 5)
      .map((p: any) => ({
        date: new Date(p.purchase_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        numbers: p.ticket_number,
        type: p.category,
        status: p.status === 'completed' ? 'Purchased' : p.status,
        amount: `฿${Number(p.price).toLocaleString()}`,
        source: p.category
      }));
  })();
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [nextDrawLabel, setNextDrawLabel] = useState('');

  useEffect(() => {
    function getNextDraw() {
      const now = new Date(), y = now.getFullYear(), m = now.getMonth();
      const d1  = new Date(y, m, 1,  15, 30);
      const d16 = new Date(y, m, 16, 15, 30);
      return now < d1 ? d1 : now < d16 ? d16 : new Date(y, m + 1, 1, 15, 30);
    }
    function tick() {
      const next = getNextDraw();
      const diff = next.getTime() - new Date().getTime();
      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        setCountdown({
          days:    Math.floor(diff / 86400000),
          hours:   Math.floor((diff / 3600000) % 24),
          minutes: Math.floor((diff / 60000) % 60),
          seconds: Math.floor((diff / 1000) % 60),
        });
      }
      setNextDrawLabel(getNextDraw().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }));
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const [activeModal, setActiveModal] = useState<'buyAgain' | 'orderHistory' | 'reminder' | null>(null);
  const [showLuckyNumbers, setShowLuckyNumbers] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [addedToCart, setAddedToCart] = useState<string | null>(null);
  const [selectedReminder, setSelectedReminder] = useState<{ method: string | null; time: string | null }>({
    method: null,
    time: null
  });
  const [reminderActivated, setReminderActivated] = useState(false);
  const itemsPerPage = 5;

  const handleAddToCart = (number: string, price: number, type: string) => {
    if (addToCart) {
      addToCart(number, price, type);
      setAddedToCart(number);
      setTimeout(() => setAddedToCart(null), 3000);
    }
  };

  const handleActivateReminder = () => {
    if (selectedReminder.method && selectedReminder.time) {
      setReminderActivated(true);
      setTimeout(() => {
        setReminderActivated(false);
        setActiveModal(null);
        setSelectedReminder({ method: null, time: null });
      }, 2000);
    }
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        let { days, hours, minutes, seconds } = prev;
        
        if (seconds > 0) {
          seconds--;
        } else {
          seconds = 59;
          if (minutes > 0) {
            minutes--;
          } else {
            minutes = 59;
            if (hours > 0) {
              hours--;
            } else {
              hours = 23;
              if (days > 0) {
                days--;
              }
            }
          }
        }
        
        return { days, hours, minutes, seconds };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const getTierColor = (tier: string) => {
    switch(tier) {
      case 'Bronze': return 'from-orange-600 to-orange-700';
      case 'Silver': return 'from-neutral-400 to-neutral-500';
      case 'Gold': return 'from-yellow-500 to-yellow-600';
      default: return 'from-neutral-400 to-neutral-500';
    }
  };

  const getTierBadgeColor = (tier: string) => {
    switch(tier) {
      case 'Bronze': return 'bg-gradient-to-r from-orange-600 to-orange-700 text-white';
      case 'Silver': return 'bg-gradient-to-r from-neutral-400 to-neutral-500 text-white';
      case 'Gold': return 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white';
      default: return 'bg-neutral-200 text-neutral-700';
    }
  };

  // ประมวลผล Tier จาก KYC Level
  const userTier = userProfile?.kyc_level === 'BASIC' ? 'Bronze' : 'Gold';

  return (
    <div className="flex gap-6 min-h-screen bg-neutral-50 -m-6 p-6">
      {/* LEFT SIDEBAR - 280px fixed */}
      <div className="w-[280px] shrink-0 space-y-4">
        {/* Profile Panel */}
        <div className={`bg-gradient-to-br ${getTierColor(userTier)} rounded-2xl p-6 shadow-lg`}>
          {/* Avatar */}
          <div className="flex justify-center mb-4">
            <div className="relative">
              <ImageWithFallback 
                src={userProfile?.profile_image_url || MEMBER_DATA.avatar}
                alt={userProfile?.username || MEMBER_DATA.name}
                className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
              />
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md">
                <Award size={16} className="text-yellow-600" fill="currentColor" />
              </div>
            </div>
          </div>

          {/* Name & Tier */}
          <div className="text-center mb-4">
            <h3 className="text-xl font-black text-white mb-2">{userProfile?.username || MEMBER_DATA.name}</h3>
            <div className="flex justify-center gap-2 flex-wrap">
              <span className={`${getTierBadgeColor(userTier)} px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-md`}>
                {userTier} Tier
              </span>
              {isPremium ? (
                <span className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-md flex items-center gap-1">
                  <Crown size={11} />
                  Premium
                </span>
              ) : (
                <button
                  onClick={onUpgrade}
                  className="bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-md flex items-center gap-1 transition-all border border-white/40"
                >
                  <Lock size={10} />
                  Upgrade
                </button>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-white/90 text-sm">
              <span className="font-bold">Member Since</span>
              <span className="font-black">{realStats?.memberSince || MEMBER_DATA.memberSince}</span>
            </div>
            <div className="flex items-center justify-between text-white text-sm">
              <span className="font-bold">Lifetime Tickets</span>
              <span className="font-black text-lg">{realStats?.totalTickets || MEMBER_DATA.lifetimeTickets}</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-2">
          <button 
            onClick={() => setActiveModal('buyAgain')}
            className="w-full flex items-center justify-between gap-3 p-4 bg-white border-2 border-neutral-200 rounded-xl hover:border-red-600 hover:bg-red-50 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-600 transition-colors">
                <ShoppingBag size={20} className="text-red-600 group-hover:text-white transition-colors" />
              </div>
              <span className="font-bold text-neutral-900 group-hover:text-red-600 transition-colors">Buy Again</span>
            </div>
            <ChevronRight size={18} className="text-neutral-400 group-hover:text-red-600 transition-colors" />
          </button>

          <button 
            onClick={() => setActiveModal('orderHistory')}
            className="w-full flex items-center justify-between gap-3 p-4 bg-white border-2 border-neutral-200 rounded-xl hover:border-red-600 hover:bg-red-50 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center group-hover:bg-red-600 transition-colors">
                <History size={20} className="text-neutral-600 group-hover:text-white transition-colors" />
              </div>
              <span className="font-bold text-neutral-900 group-hover:text-red-600 transition-colors">Order History</span>
            </div>
            <ChevronRight size={18} className="text-neutral-400 group-hover:text-red-600 transition-colors" />
          </button>

          <button 
            onClick={() => setActiveModal('reminder')}
            className="w-full flex items-center justify-between gap-3 p-4 bg-white border-2 border-neutral-200 rounded-xl hover:border-red-600 hover:bg-red-50 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center group-hover:bg-red-600 transition-colors">
                <Bell size={20} className="text-neutral-600 group-hover:text-white transition-colors" />
              </div>
              <span className="font-bold text-neutral-900 group-hover:text-red-600 transition-colors">Draw Reminder</span>
            </div>
            <ChevronRight size={18} className="text-neutral-400 group-hover:text-red-600 transition-colors" />
          </button>
        </div>

        {/* Personal Information Card */}
        <div className="bg-white border-2 border-neutral-200 rounded-2xl p-5 shadow-sm">
          <h4 className="font-black text-sm text-neutral-900 mb-4 uppercase tracking-wider flex items-center gap-2">
            <Sparkles size={14} className="text-yellow-600" />
            Personal Info
          </h4>
          <div className="space-y-3">
            <div className="flex items-start gap-2.5">
              <Mail size={14} className="text-neutral-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Email</p>
                <p className="text-xs font-bold text-neutral-700">{userProfile?.email || MEMBER_DATA.name.split(' ')[0].toLowerCase() + '@email.com'}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone size={14} className="text-neutral-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Phone</p>
                <p className="text-xs font-bold text-neutral-700">{userProfile?.phone_number || '+66 81 234 5678'}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin size={14} className="text-neutral-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Location</p>
                <p className="text-xs font-bold text-neutral-700">Bangkok, Thailand</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Gift size={14} className="text-neutral-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Birthday</p>
                <p className="text-xs font-bold text-neutral-700">{userProfile?.birth_date || 'April 12, 1988'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Interests & Preferences Card */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-100 rounded-2xl p-5 shadow-sm">
          <h4 className="font-black text-sm text-purple-900 mb-4 uppercase tracking-wider flex items-center gap-2">
            <Heart size={14} className="text-pink-600" fill="currentColor" />
            Interests & Traits
          </h4>
          <div className="space-y-3">
            {/* Favorite Strategy */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Target size={12} className="text-purple-600" />
                <p className="text-[10px] font-black text-purple-600 uppercase tracking-wider">Favorite Strategy</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className="bg-white border border-purple-200 text-purple-700 px-2.5 py-1 rounded-lg text-xs font-black">
                  AI Smart Pick
                </span>
                <span className="bg-white border border-purple-200 text-purple-700 px-2.5 py-1 rounded-lg text-xs font-black">
                  Hot Numbers
                </span>
              </div>
            </div>

            {/* Playing Style */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Zap size={12} className="text-purple-600" />
                <p className="text-[10px] font-black text-purple-600 uppercase tracking-wider">Playing Style</p>
              </div>
              <div className="bg-white border border-purple-200 rounded-lg p-2.5">
                <p className="text-xs font-bold text-purple-900">Strategic & Data-Driven</p>
                <p className="text-[10px] text-purple-600 mt-0.5">Prefers analytics over random picks</p>
              </div>
            </div>

            {/* Lucky Charm */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Star size={12} className="text-purple-600" fill="currentColor" />
                <p className="text-[10px] font-black text-purple-600 uppercase tracking-wider">Lucky Charm</p>
              </div>
              <div className="flex items-center gap-2 bg-gradient-to-r from-yellow-100 to-amber-100 border border-yellow-200 rounded-lg p-2.5">
                <span className="text-2xl">🐉</span>
                <div>
                  <p className="text-xs font-black text-amber-900">Dragon</p>
                  <p className="text-[9px] text-amber-700">Year of Birth Symbol</p>
                </div>
              </div>
            </div>

            {/* Purchase Pattern */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Clock size={12} className="text-purple-600" />
                <p className="text-[10px] font-black text-purple-600 uppercase tracking-wider">Pattern</p>
              </div>
              <div className="bg-white border border-purple-200 rounded-lg p-2.5">
                <p className="text-xs font-bold text-purple-900">Early Bird Buyer</p>
                <p className="text-[10px] text-purple-600 mt-0.5">Usually purchases 3-5 days before draw</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT CONTENT AREA */}
      <div className="flex-1 space-y-6">
        {/* Row 1: Win Summary + Next Draw Countdown */}
        <div className="grid grid-cols-2 gap-6">
          {/* Win Summary Card */}
          <motion.div 
            whileHover={{ y: -2 }}
            className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 shadow-lg relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Trophy size={120} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <Trophy size={24} className="text-white" />
                </div>
                <div>
                  <h3 className="text-white/90 text-sm font-bold uppercase tracking-wider">Win Summary</h3>
                  <p className="text-white text-2xl font-black">
                    {totalWinsCount} Times Won
                  </p>
                </div>
              </div>
              
              {totalWinsCount > 0 ? (
                <>
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 mb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white/90 text-xs font-bold mb-1">Best Prize</p>
                        <p className="text-white text-3xl font-black">฿{bestPrize.toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-white/90 text-xs font-bold mb-1">Total Won</p>
                        <p className="text-white text-xl font-black">฿{totalWonAmount.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-white/90 text-sm font-bold">🎉 You're on a winning streak!</p>
                </>
              ) : (
                <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                  <p className="text-white text-sm font-bold">Your lucky day is coming! Keep playing and stay positive. 🍀</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Next Draw Countdown Card */}
          <motion.div 
            whileHover={{ y: -2 }}
            className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-6 shadow-lg relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Clock size={120} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <Calendar size={24} className="text-white" />
                </div>
                <div>
                  <h3 className="text-white/90 text-sm font-bold uppercase tracking-wider">Next Draw</h3>
                  <p className="text-white text-lg font-black">{nextDrawLabel}</p>
                </div>
              </div>

              {/* Countdown Timer */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                {[
                  { label: 'Days', value: countdown.days },
                  { label: 'Hours', value: countdown.hours },
                  { label: 'Mins', value: countdown.minutes },
                  { label: 'Secs', value: countdown.seconds }
                ].map((unit, idx) => (
                  <div key={idx} className="bg-white/20 backdrop-blur-sm rounded-xl p-3 text-center">
                    <p className="text-white text-2xl font-black font-mono leading-none mb-1">
                      {unit.value.toString().padStart(2, '0')}
                    </p>
                    <p className="text-white/80 text-[10px] font-bold uppercase tracking-wider">{unit.label}</p>
                  </div>
                ))}
              </div>

              <button className="w-full bg-white hover:bg-neutral-100 text-red-600 py-3 rounded-xl font-black text-sm transition-all flex items-center justify-center gap-2">
                <Bell size={16} />
                Set Reminder
              </button>
            </div>
          </motion.div>
        </div>

        {/* Row 2: My Lucky Numbers + Spend Overview */}
        <div className="grid grid-cols-2 gap-6">
          {/* My Lucky Numbers */}
          <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-neutral-900 flex items-center gap-2">
                My Lucky Numbers 🍀
              </h3>
              <button 
                onClick={() => setShowLuckyNumbers(!showLuckyNumbers)}
                className="text-xs font-bold text-neutral-500 hover:text-red-600 transition-colors"
              >
                {showLuckyNumbers ? 'Hide' : 'Show'}
              </button>
            </div>

            {showLuckyNumbers && (
              <div className="space-y-4">
                {luckyNumbers === null ? (
                  // Loading state
                  <div className="space-y-3">
                    {[1,2,3].map(i => (
                      <div key={i} className="h-8 bg-neutral-100 rounded-lg animate-pulse" />
                    ))}
                  </div>
                ) : luckyNumbers.length === 0 ? (
                  // Empty state — user ใหม่ยังไม่เคยถูกรางวัล
                  <div className="text-center py-8">
                    <p className="text-4xl mb-3">🍀</p>
                    <p className="font-bold text-neutral-600 text-sm">No winning numbers yet</p>
                    <p className="text-xs text-neutral-400 mt-1">Lucky numbers will appear after your first win!</p>
                  </div>
                ) : (
                  <>
                    {/* Number Pills */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      {luckyNumbers.map((item, idx) => (
                        <div
                          key={idx}
                          className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white px-4 py-2 rounded-lg font-black text-lg shadow-md"
                        >
                          {item.number}
                        </div>
                      ))}
                    </div>
                    {/* Frequency Bars */}
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Win Frequency</p>
                      {luckyNumbers.map((item, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-black text-neutral-900">{item.number}</span>
                            <span className="text-xs font-bold text-neutral-500">{item.frequency} times</span>
                          </div>
                          <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${item.percentage}%` }}
                              transition={{ duration: 1, delay: idx * 0.1 }}
                              className="h-full bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Monthly Summary */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
            {/* Decorative Background */}
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <Target size={150} />
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-black text-purple-900 flex items-center gap-2">
                  📊 Monthly Summary
                </h3>
                <span className="text-xs font-black text-purple-700 bg-purple-100 px-3 py-1 rounded-full">
                  {currentMonthLabel}
                </span>
              </div>

              {monthlyPurchases === null ? (
                // Loading state
                <div className="space-y-3">
                  {[1,2,3].map(i => (
                    <div key={i} className="h-12 bg-purple-100/50 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : monthlyStats === null ? (
                // Empty state — ยังไม่มีการซื้อเดือนนี้
                <div className="text-center py-8">
                  <p className="text-4xl mb-3">📭</p>
                  <p className="font-bold text-purple-700 text-sm">No purchases this month</p>
                  <p className="text-xs text-purple-400 mt-1">Stats will appear after your first purchase!</p>
                </div>
              ) : (
                <>
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-white border border-purple-200 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <ShoppingBag size={16} className="text-purple-600" />
                        <p className="text-xs font-bold text-purple-600 uppercase tracking-wider">Tickets Bought</p>
                      </div>
                      <p className="text-3xl font-black text-purple-900">{monthlyStats.ticketsPurchased}</p>
                    </div>
                    <div className="bg-white border border-purple-200 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingDown size={16} className="text-purple-600" />
                        <p className="text-xs font-bold text-purple-600 uppercase tracking-wider">Total Spent</p>
                      </div>
                      <p className="text-3xl font-black text-purple-900">฿{monthlyStats.totalSpent.toLocaleString()}</p>
                    </div>
                  </div>
                  {/* Info Cards */}
                  <div className="space-y-2">
                    <div className="bg-white border border-purple-200 rounded-lg p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Star size={14} className="text-purple-600" fill="currentColor" />
                        <span className="text-xs font-bold text-neutral-600">Most Purchased</span>
                      </div>
                      <span className="bg-purple-100 text-purple-900 px-3 py-1 rounded-lg text-xs font-black">{monthlyStats.mostPurchasedType}</span>
                    </div>
                    <div className="bg-white border border-purple-200 rounded-lg p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Heart size={14} className="text-purple-600" fill="currentColor" />
                        <span className="text-xs font-bold text-neutral-600">Favorite Source</span>
                      </div>
                      <span className="bg-purple-100 text-purple-900 px-3 py-1 rounded-lg text-xs font-black">{monthlyStats.favoriteSource}</span>
                    </div>
                    <div className="bg-white border border-purple-200 rounded-lg p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-purple-600" />
                        <span className="text-xs font-bold text-neutral-600">Draws Joined</span>
                      </div>
                      <span className="bg-purple-100 text-purple-900 px-3 py-1 rounded-lg text-xs font-black">{monthlyStats.drawsParticipated} of 6</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Row 3: Recent Activity - Simplified */}
        <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-black text-neutral-900">Recent Activity</h3>
            <span className="text-xs font-bold text-neutral-500">
              {recentActivity === null ? '—' : `${recentActivity.length} Tickets`}
            </span>
          </div>

          {recentActivity === null ? (
            // Loading state
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="h-16 bg-neutral-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : recentActivity.length === 0 ? (
            // Empty state — user ใหม่ยังไม่เคยซื้อ
            <div className="text-center py-12">
              <p className="text-4xl mb-3">🎟️</p>
              <p className="font-bold text-neutral-600 text-sm">No purchases yet</p>
              <p className="text-xs text-neutral-400 mt-1">Your ticket history will appear here after your first purchase!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((activity, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 bg-neutral-50 hover:bg-neutral-100 rounded-xl border border-neutral-200 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-xs font-bold text-neutral-500 mb-1">{activity.date.split(',')[0]}</p>
                      <p className="text-lg font-black text-neutral-900">{activity.date.split(' ')[1]}</p>
                    </div>
                    <div>
                      <span className="inline-block bg-neutral-900 text-white px-4 py-1.5 rounded-lg font-black text-lg font-mono mb-1">
                        {activity.numbers}
                      </span>
                      <p className="text-xs font-bold text-neutral-500">{activity.type} • from {activity.source}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-blue-100 text-blue-700 mb-1">
                      <ShoppingBag size={12} />
                      {activity.status}
                    </span>
                    <p className="text-sm font-bold text-neutral-600">{activity.amount}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
      
      {/* MODALS */}
      {activeModal && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          onClick={() => setActiveModal(null)}
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-2xl"
          >
            {/* Buy Again Modal */}
            {activeModal === 'buyAgain' && (
              <div className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-black text-neutral-900">Buy Again - Quick Repurchase</h2>
                  <button 
                    onClick={() => setActiveModal(null)}
                    className="text-neutral-400 hover:text-neutral-900 transition-colors"
                  >
                    ✕
                  </button>
                </div>
                
                <p className="text-sm text-neutral-600 mb-6">Your most frequently purchased numbers - ready to buy again!</p>
                
                <div className="space-y-4">
                  {(() => {
                    if (isLoadingPurchases) return (
                      <div className="space-y-3">
                        {[1,2,3].map(i => <div key={i} className="h-20 bg-neutral-100 rounded-xl animate-pulse" />)}
                      </div>
                    );
                    if (purchases.length === 0) return (
                      <div className="text-center py-12">
                        <p className="text-4xl mb-3">🎟️</p>
                        <p className="font-bold text-neutral-600 text-sm">No purchase history yet</p>
                        <p className="text-xs text-neutral-400 mt-1">Buy your first ticket to see it here!</p>
                      </div>
                    );
                    // นับความถี่ของแต่ละ ticket_number และหา lastBought
                    const ticketMap: Record<string, { category: string; lastDate: string; price: number; count: number }> = {};
                    purchases.forEach((p: any) => {
                      const key = String(p.ticket_number);
                      if (!ticketMap[key]) {
                        ticketMap[key] = { category: p.category, lastDate: p.purchase_date, price: Number(p.price), count: 0 };
                      }
                      ticketMap[key].count++;
                      if (new Date(p.purchase_date) > new Date(ticketMap[key].lastDate)) {
                        ticketMap[key].lastDate = p.purchase_date;
                      }
                    });
                    // นับ wins ของแต่ละ ticket_number
                    const winMap: Record<string, number> = {};
                    wins.forEach((w: any) => {
                      const key = String(w.ticket_number);
                      winMap[key] = (winMap[key] || 0) + 1;
                    });
                    // เรียงตามความถี่มากสุด แสดงสูงสุด 5 รายการ
                    const topTickets = Object.entries(ticketMap)
                      .sort((a, b) => b[1].count - a[1].count)
                      .slice(0, 5)
                      .map(([numbers, info]) => ({
                        numbers,
                        set: info.category,
                        lastBought: new Date(info.lastDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                        wins: winMap[numbers] || 0,
                        price: `฿${info.price}`,
                        priceNum: info.price,
                      }));
                    return topTickets.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-neutral-50 rounded-xl border-2 border-neutral-200 hover:border-red-600 hover:bg-red-50 transition-all group">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="bg-neutral-900 text-white px-4 py-1.5 rounded-lg font-black text-lg font-mono">{item.numbers}</span>
                          <span className="text-xs font-bold text-neutral-500 uppercase">{item.set}</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-neutral-600">
                          <span className="flex items-center gap-1">
                            <History size={12} />
                            Last bought: {item.lastBought}
                          </span>
                          <span className="flex items-center gap-1">
                            <Trophy size={12} className={item.wins > 0 ? 'text-green-600' : 'text-neutral-400'} />
                            {item.wins} {item.wins === 1 ? 'win' : 'wins'}
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleAddToCart(item.numbers, item.priceNum, item.set)}
                        className={`bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-black text-sm transition-all flex items-center gap-2 ${
                          addedToCart === item.numbers ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        <ShoppingBag size={16} />
                        {item.price}
                      </button>
                    </div>
                  ));
                  })()}
                </div>
                
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                  <p className="text-xs font-bold text-blue-900">💡 Tip: Numbers you've won with before have a gold star highlight!</p>
                </div>
              </div>
            )}
            
            {/* Order History Modal */}
            {activeModal === 'orderHistory' && (
              <div className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-black text-neutral-900">Complete Order History</h2>
                  <button 
                    onClick={() => setActiveModal(null)}
                    className="text-neutral-400 hover:text-neutral-900 transition-colors"
                  >
                    ✕
                  </button>
                </div>
                
                {(() => {
                  const thisMonthCount = isLoadingPurchases ? null : (monthlyPurchases?.length ?? 0);
                  const totalSpentAmount = isLoadingPurchases ? null : purchases.reduce((s: number, p: any) => s + Number(p.price), 0);
                  // แปลง purchases ทั้งหมดเรียงจากใหม่ไปเก่า
                  const allActivity = isLoadingPurchases ? null : [...purchases]
                    .sort((a: any, b: any) => new Date(b.purchase_date).getTime() - new Date(a.purchase_date).getTime())
                    .map((p: any) => ({
                      date: new Date(p.purchase_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                      numbers: p.ticket_number,
                      type: p.category,
                      status: p.status === 'completed' ? 'Purchased' : p.status,
                      amount: `฿${Number(p.price).toLocaleString()}`,
                    }));
                  return (
                    <>
                      <div className="mb-6 grid grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-blue-50 rounded-xl border border-blue-200">
                          <p className="text-xs font-bold text-neutral-500 uppercase mb-1">Total Orders</p>
                          <p className="text-2xl font-black text-blue-600">
                            {isLoadingPurchases ? '—' : purchases.length}
                          </p>
                        </div>
                        <div className="text-center p-4 bg-green-50 rounded-xl border border-green-200">
                          <p className="text-xs font-bold text-neutral-500 uppercase mb-1">This Month</p>
                          <p className="text-2xl font-black text-green-600">
                            {thisMonthCount === null ? '—' : thisMonthCount}
                          </p>
                        </div>
                        <div className="text-center p-4 bg-red-50 rounded-xl border border-red-200">
                          <p className="text-xs font-bold text-neutral-500 uppercase mb-1">Total Spent</p>
                          <p className="text-2xl font-black text-red-600">
                            {totalSpentAmount === null ? '—' : totalSpentAmount >= 1000 ? `฿${(totalSpentAmount / 1000).toFixed(1)}k` : `฿${totalSpentAmount}`}
                          </p>
                        </div>
                      </div>
                      
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {allActivity === null ? (
                          <div className="space-y-3">
                            {[1,2,3].map(i => <div key={i} className="h-16 bg-neutral-100 rounded-xl animate-pulse" />)}
                          </div>
                        ) : allActivity.length === 0 ? (
                          <div className="text-center py-12">
                            <p className="text-4xl mb-3">📋</p>
                            <p className="font-bold text-neutral-600 text-sm">No orders yet</p>
                            <p className="text-xs text-neutral-400 mt-1">Your purchase history will appear here</p>
                          </div>
                        ) : allActivity.map((activity, idx) => (
                          <div key={idx} className="flex items-center gap-4 p-4 bg-neutral-50 rounded-xl border border-neutral-200">
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-neutral-200">
                              <ShoppingBag size={18} className="text-neutral-600" />
                            </div>
                            <div className="flex-1">
                              <p className="font-black text-sm text-neutral-900 mb-0.5">{activity.type} - {activity.numbers}</p>
                              <p className="text-xs text-neutral-500">{activity.date}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-black text-lg text-neutral-900">{activity.amount}</p>
                              <p className="text-[10px] font-bold text-neutral-400 uppercase">{activity.status}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
            
            {/* Draw Reminder Modal */}
            {activeModal === 'reminder' && (
              <div className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-black text-neutral-900">Set Draw Reminder</h2>
                  <button 
                    onClick={() => {
                      setActiveModal(null);
                      setReminderActivated(false);
                      setSelectedReminder({ method: null, time: null });
                    }}
                    className="text-neutral-400 hover:text-neutral-900 transition-colors"
                  >
                    ✕
                  </button>
                </div>
                
                {!reminderActivated ? (
                  <>
                    <div className="mb-6 p-6 bg-gradient-to-br from-red-600 to-red-700 rounded-xl text-white">
                      <div className="flex items-center gap-3 mb-3">
                        <Calendar size={24} />
                        <div>
                          <p className="text-sm font-bold uppercase tracking-wider text-red-200">Next Draw</p>
                          <p className="text-2xl font-black">{nextDrawLabel}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { label: 'Days', value: countdown.days },
                          { label: 'Hours', value: countdown.hours },
                          { label: 'Mins', value: countdown.minutes },
                          { label: 'Secs', value: countdown.seconds }
                        ].map((unit, idx) => (
                          <div key={idx} className="bg-white/20 backdrop-blur-sm rounded-lg p-2 text-center">
                            <p className="text-xl font-black font-mono leading-none mb-0.5">
                              {unit.value.toString().padStart(2, '0')}
                            </p>
                            <p className="text-[9px] font-bold uppercase tracking-wider text-white/80">{unit.label}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-bold text-neutral-700 mb-2">Reminder Method</label>
                        <div className="grid grid-cols-2 gap-3">
                          <button 
                            onClick={() => setSelectedReminder({ ...selectedReminder, method: 'push' })}
                            className={`p-4 border-2 rounded-xl transition-all group ${
                              selectedReminder.method === 'push'
                                ? 'bg-red-50 border-red-600'
                                : 'bg-neutral-50 hover:bg-red-50 border-neutral-200 hover:border-red-600'
                            }`}
                          >
                            <div className="flex items-center justify-center gap-2 mb-2">
                              <Bell size={20} className={selectedReminder.method === 'push' ? 'text-red-600' : 'text-neutral-600 group-hover:text-red-600'} />
                            </div>
                            <p className={`text-sm font-black ${selectedReminder.method === 'push' ? 'text-red-900' : 'text-neutral-900'}`}>Push Notification</p>
                            {selectedReminder.method === 'push' && (
                              <div className="mt-2 flex items-center justify-center">
                                <CheckCircle2 size={16} className="text-red-600" />
                              </div>
                            )}
                          </button>
                          <button 
                            onClick={() => setSelectedReminder({ ...selectedReminder, method: 'email' })}
                            className={`p-4 border-2 rounded-xl transition-all group ${
                              selectedReminder.method === 'email'
                                ? 'bg-red-50 border-red-600'
                                : 'bg-neutral-50 hover:bg-red-50 border-neutral-200 hover:border-red-600'
                            }`}
                          >
                            <div className="flex items-center justify-center gap-2 mb-2">
                              <Mail size={20} className={selectedReminder.method === 'email' ? 'text-red-600' : 'text-neutral-600 group-hover:text-red-600'} />
                            </div>
                            <p className={`text-sm font-black ${selectedReminder.method === 'email' ? 'text-red-900' : 'text-neutral-900'}`}>Email</p>
                            {selectedReminder.method === 'email' && (
                              <div className="mt-2 flex items-center justify-center">
                                <CheckCircle2 size={16} className="text-red-600" />
                              </div>
                            )}
                          </button>
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-bold text-neutral-700 mb-2">Remind Me</label>
                        <div className="space-y-2">
                          {[
                            { value: '1day', label: '1 day before' },
                            { value: '3hours', label: '3 hours before' },
                            { value: '1hour', label: '1 hour before' },
                            { value: '30mins', label: '30 minutes before' }
                          ].map((option, idx) => (
                            <button 
                              key={idx} 
                              onClick={() => setSelectedReminder({ ...selectedReminder, time: option.value })}
                              className={`w-full p-3 border-2 rounded-xl text-left font-bold text-sm transition-all ${
                                selectedReminder.time === option.value
                                  ? 'bg-red-50 border-red-600'
                                  : 'bg-neutral-50 hover:bg-red-50 border-neutral-200 hover:border-red-600'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className={selectedReminder.time === option.value ? 'text-red-900' : 'text-neutral-900'}>
                                  {option.label}
                                </span>
                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                                  selectedReminder.time === option.value
                                    ? 'border-red-600 bg-red-600'
                                    : 'border-neutral-300'
                                }`}>
                                  {selectedReminder.time === option.value && (
                                    <CheckCircle2 size={12} className="text-white" />
                                  )}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      <button 
                        onClick={handleActivateReminder}
                        disabled={!selectedReminder.method || !selectedReminder.time}
                        className={`w-full py-4 rounded-xl font-black text-sm transition-all flex items-center justify-center gap-2 ${
                          selectedReminder.method && selectedReminder.time
                            ? 'bg-red-600 hover:bg-red-700 text-white cursor-pointer'
                            : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                        }`}
                      >
                        <Bell size={18} />
                        Activate Reminder
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-6">
                    {/* Success State */}
                    <div className="text-center py-8">
                      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle2 size={40} className="text-green-600" />
                      </div>
                      <h3 className="text-2xl font-black text-neutral-900 mb-2">Reminder Activated!</h3>
                      <p className="text-sm text-neutral-600">
                        You'll receive a {selectedReminder.method === 'push' ? 'push notification' : 'email'} {
                          selectedReminder.time === '1day' ? '1 day' :
                          selectedReminder.time === '3hours' ? '3 hours' :
                          selectedReminder.time === '1hour' ? '1 hour' : '30 minutes'
                        } before the draw.
                      </p>
                    </div>

                    {/* Quick Actions After Setting Reminder */}
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-neutral-500 uppercase tracking-wider">What's Next?</p>
                      
                      {/* Auto-Buy Setup */}
                      <button className="w-full p-4 bg-gradient-to-br from-purple-50 to-red-50 border-2 border-purple-200 hover:border-purple-600 rounded-xl transition-all group text-left">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Zap size={24} className="text-white" />
                          </div>
                          <div className="flex-1">
                            <p className="font-black text-sm text-neutral-900 mb-0.5">Set Up Auto-Buy</p>
                            <p className="text-xs text-neutral-600">Automatically purchase your favorite numbers before each draw</p>
                          </div>
                          <ChevronRight size={20} className="text-neutral-400 group-hover:text-purple-600" />
                        </div>
                      </button>

                      {/* Buy Again Quick Access */}
                      <button 
                        onClick={() => {
                          setReminderActivated(false);
                          setActiveModal('buyAgain');
                        }}
                        className="w-full p-4 bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 hover:border-blue-600 rounded-xl transition-all group text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                            <History size={24} className="text-white" />
                          </div>
                          <div className="flex-1">
                            <p className="font-black text-sm text-neutral-900 mb-0.5">Buy Your Favorites Again</p>
                            <p className="text-xs text-neutral-600">Quick access to your most purchased numbers</p>
                          </div>
                          <ChevronRight size={20} className="text-neutral-400 group-hover:text-blue-600" />
                        </div>
                      </button>

                      {/* Manage Lucky Numbers */}
                      <button className="w-full p-4 bg-gradient-to-br from-sky-50 to-blue-50 border-2 border-sky-200 hover:border-sky-600 rounded-xl transition-all group text-left">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-sky-600 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Star size={24} className="text-white" />
                          </div>
                          <div className="flex-1">
                            <p className="font-black text-sm text-neutral-900 mb-0.5">Manage Lucky Numbers</p>
                            <p className="text-xs text-neutral-600">Save your favorite combinations for quick access</p>
                          </div>
                          <ChevronRight size={20} className="text-neutral-400 group-hover:text-sky-600" />
                        </div>
                      </button>

                      {/* View All Reminders */}
                      <button className="w-full p-4 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 hover:border-green-600 rounded-xl transition-all group text-left">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Bell size={24} className="text-white" />
                          </div>
                          <div className="flex-1">
                            <p className="font-black text-sm text-neutral-900 mb-0.5">View All Reminders</p>
                            <p className="text-xs text-neutral-600">Manage your notification preferences</p>
                          </div>
                          <div className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-black">
                            3 Active
                          </div>
                        </div>
                      </button>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-3 pt-4 border-t border-neutral-200">
                      <button 
                        onClick={() => {
                          setReminderActivated(false);
                          setSelectedReminder({ method: null, time: null });
                        }}
                        className="py-3 px-4 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl font-black text-sm transition-all"
                      >
                        Set Another
                      </button>
                      <button 
                        onClick={() => {
                          setActiveModal(null);
                          setReminderActivated(false);
                          setSelectedReminder({ method: null, time: null });
                        }}
                        className="py-3 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-black text-sm transition-all"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}