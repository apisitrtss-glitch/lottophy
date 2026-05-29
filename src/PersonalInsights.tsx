import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { 
  Trophy, 
  TrendingUp, 
  Target, 
  Award, 
  Calendar, 
  History, 
  ArrowUpRight, 
  Search, 
  GitGraph, 
  Filter, 
  CheckCircle2, 
  ChevronDown, 
  Zap,
  Wallet,
  ShoppingBag,
  TrendingDown,
  Clock,
  Star,
  Sparkles,
  Activity,
  BarChart3,
  DollarSign,
  Percent,
  Hash,
  Package,
  User,
  Lock,
  Crown
} from 'lucide-react';
import { MemberProfile } from './MemberProfile';
import { supabase } from "./supabaseClient"; 

// --- Mock Data ส่วนที่ยังไม่ได้ผูก Database (เก็บไว้เพื่อให้ UI ส่วนอื่นไม่พัง) ---
const WIN_HISTORY = [
  { month: 'Jan', wins: 20 }, { month: 'Feb', wins: 45 }, { month: 'Mar', wins: 30 },
  { month: 'Apr', wins: 85 }, { month: 'May', wins: 40 }, { month: 'Jun', wins: 60 },
];
const NUMBER_FREQUENCY = [
  { num: '12', count: 18 }, { num: '33', count: 14 }, { num: '05', count: 12 },
  { num: '41', count: 11 }, { num: '24', count: 9 }, { num: '09', count: 7 },
];
const SPENDING_TRENDS_MOCK = [
  { month: 'Nov', spent: 2200, won: 1800 }, { month: 'Dec', spent: 3400, won: 4200 },
  { month: 'Jan', spent: 2800, won: 2500 }, { month: 'Feb', spent: 3100, won: 3800 },
  { month: 'Mar', spent: 3600, won: 8500 }, { month: 'Apr', spent: 2900, won: 6200 },
];
const PURCHASE_BREAKDOWN = [
  { name: 'Hot Numbers', value: 960, percentage: 32 },
  { name: 'Statistical', value: 720, percentage: 24 },
  { name: 'Ai Smart Pick', value: 840, percentage: 28 },
  { name: 'Dream Numbers', value: 480, percentage: 16 },
];
const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#ec4899'];
const DIGIT_ANALYSIS_MOCK = [
  { digit: '0', frequency: 12, wins: 3 }, { digit: '1', frequency: 18, wins: 5 },
  { digit: '2', frequency: 24, wins: 8 }, { digit: '3', frequency: 15, wins: 4 },
  { digit: '4', frequency: 14, wins: 3 }, { digit: '5', frequency: 20, wins: 6 },
  { digit: '6', frequency: 11, wins: 2 }, { digit: '7', frequency: 16, wins: 4 },
  { digit: '8', frequency: 19, wins: 5 }, { digit: '9', frequency: 13, wins: 3 },
];
const PATTERN_DATA = [
  { category: 'Hot Numbers', score: 85 }, { category: 'Statistical', score: 72 },
  { category: 'Ai Smart', score: 90 }, { category: 'Dream Numbers', score: 45 },
  { category: 'Random Pick', score: 35 },
];
const RECENT_ACTIVITIES = [
  { date: 'Apr 16, 2026', type: 'win', title: 'Won 3-Digit Front Prize', amount: '฿4,000', numbers: '534' },
  { date: 'Apr 15, 2026', type: 'purchase', title: 'Purchased Hot Numbers', amount: '฿320', numbers: '534782, 112233' },
  { date: 'Apr 10, 2026', type: 'purchase', title: 'Ai Smart Pick Bundle', amount: '฿480', numbers: '445566, 778899, 990011' },
  { date: 'Apr 1, 2026', type: 'win', title: 'Won 2-Digit Prize', amount: '฿2,000', numbers: '82' },
];
const WIN_PROJECTION = [
  { draw: 'Feb 1', actual: 3800, projected: null, lower: null, upper: null },
  { draw: 'Feb 16', actual: 0, projected: null, lower: null, upper: null },
  { draw: 'Mar 1', actual: 2500, projected: null, lower: null, upper: null },
  { draw: 'Mar 16', actual: 6000, projected: null, lower: null, upper: null },
  { draw: 'Apr 1', actual: 2000, projected: null, lower: null, upper: null },
  { draw: 'Apr 16', actual: 4000, projected: null, lower: null, upper: null },
  { draw: 'May 1', actual: null, projected: 3800, lower: 1800, upper: 6500 },
  { draw: 'May 16', actual: null, projected: 5200, lower: 2500, upper: 8500 },
];
const WATERFALL_DATA = [
  { name: 'Start Balance', value: 0, displayValue: 5000, start: 0, end: 5000, color: '#3b82f6', isTotal: true },
  { name: 'Ticket Purchases', value: -18000, displayValue: 18000, start: 5000, end: -13000, color: '#ef4444', isTotal: false },
  { name: '1st Prize Wins', value: 20000, displayValue: 20000, start: -13000, end: 7000, color: '#10b981', isTotal: false },
  { name: '2-Digit Wins', value: 12000, displayValue: 12000, start: 7000, end: 19000, color: '#10b981', isTotal: false },
  { name: '3-Digit Wins', value: 10500, displayValue: 10500, start: 19000, end: 29500, color: '#10b981', isTotal: false },
  { name: 'Platform Fees', value: -5000, displayValue: 5000, start: 29500, end: 24500, color: '#f97316', isTotal: false },
  { name: 'Net Profit', value: 0, displayValue: 24500, start: 0, end: 24500, color: '#10b981', isTotal: true },
];

// --- Main Component ---
export function PersonalInsights({ addToCart }: { addToCart?: (number: string, price: number, type: string) => void }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [timeFilter, setTimeFilter] = useState<'6months' | 'lifetime'>('6months');
  const [isPremiumUnlocked, setIsPremiumUnlocked] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Subscription States
  const [subscriptionLoading, setSubscriptionLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'confirm' | 'processing' | 'success'>('confirm');
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [subscriptionExpiry, setSubscriptionExpiry] = useState<string | null>(null);

  // Data States
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [realStats, setRealStats] = useState({
    totalTickets: 0,
    totalSpent: 0,
    totalWins: 0,
    roi: '0%',
    memberSince: ''
  });
  const [spendingTrends, setSpendingTrends] = useState<any[]>([]);
  const [luckyDigits, setLuckyDigits] = useState<any[]>([]);
  const [rawPurchases, setRawPurchases] = useState<any[] | null>(null);
  const [rawWins, setRawWins] = useState<any[] | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // ── Fetch subscription status ──
  useEffect(() => {
    async function fetchSubscription() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        setCurrentUserId(user.id);

        const { data } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .eq('plan', 'premium_analytics')
          .maybeSingle();

        if (data) {
          const isActive = data.status === 'active' && new Date(data.expires_at) > new Date();
          setIsPremiumUnlocked(isActive);
          if (isActive) setSubscriptionExpiry(data.expires_at);
        }
      } catch (e) {
        console.error('Subscription fetch error:', e);
      } finally {
        setSubscriptionLoading(false);
      }
    }
    fetchSubscription();
  }, []);

  // ── Mock payment handler ──
  async function handleSubscribe() {
    setPaymentStep('processing');
    await new Promise(r => setTimeout(r, 2000)); // simulate processing

    try {
      if (!currentUserId) throw new Error('No user');
      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + 1);

      await supabase.from('subscriptions').upsert({
        user_id: currentUserId,
        plan: 'premium_analytics',
        status: 'active',
        price: 69,
        currency: 'THB',
        subscribed_at: new Date().toISOString(),
        expires_at: expiresAt.toISOString(),
      }, { onConflict: 'user_id,plan' });

      setSubscriptionExpiry(expiresAt.toISOString());
      setPaymentStep('success');
      await new Promise(r => setTimeout(r, 1800));
      setIsPremiumUnlocked(true);
      setShowPaymentModal(false);
      setPaymentStep('confirm');
    } catch (e) {
      console.error('Subscription save error:', e);
      setPaymentStep('confirm');
    }
  }

  useEffect(() => {
    async function fetchPersonalInsights() {
      try {
        setLoading(true);
        
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) throw authError;

        // Fetch data from 3 tables simultaneously
        const [
          { data: profileData },
          { data: purchasesData },
          { data: winsData }
        ] = await Promise.all([
          supabase.from('user_profiles').select('*').eq('user_id', user.id).maybeSingle(),
          supabase.from('purchases').select('*').eq('user_id', user.id),
          supabase.from('winning_history').select('*').eq('user_id', user.id)
        ]);

        setUserProfile(profileData);

        const purchases = purchasesData || [];
        const wins = winsData || [];

        // Store raw data for child components
        setRawPurchases(purchases);
        setRawWins(wins);

        // 1. Calculate Overview Stats
        const totalTickets = purchases.length;
        const totalSpent = purchases.reduce((sum, item) => sum + Number(item.price), 0);
        const totalWins = wins.reduce((sum, item) => sum + Number(item.prize_amount), 0);
        const roiValue = totalSpent > 0 ? (((totalWins - totalSpent) / totalSpent) * 100).toFixed(1) : 0;
        
        const memberSince = purchases.length > 0 
          ? new Date(purchases[0].purchase_date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
          : new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

        setRealStats({
          totalTickets,
          totalSpent,
          totalWins,
          roi: Number(roiValue) > 0 ? `+${roiValue}%` : `${roiValue}%`,
          memberSince
        });

        // 2. Spending vs Winnings Trend Data Transformation
        const trendsMap: Record<string, { spent: number, won: number }> = {};
        
        purchases.forEach(p => {
          const month = new Date(p.purchase_date).toLocaleString('en-US', { month: 'short' });
          if (!trendsMap[month]) trendsMap[month] = { spent: 0, won: 0 };
          trendsMap[month].spent += Number(p.price);
        });

        wins.forEach(w => {
          const month = new Date(w.win_date).toLocaleString('en-US', { month: 'short' });
          if (!trendsMap[month]) trendsMap[month] = { spent: 0, won: 0 };
          trendsMap[month].won += Number(w.prize_amount);
        });

        const formattedTrends = Object.keys(trendsMap).map(month => ({
          month,
          spent: trendsMap[month].spent,
          won: trendsMap[month].won
        }));
        
        // If user has no data yet, provide mock data to keep UI looking nice
        setSpendingTrends(formattedTrends.length > 0 ? formattedTrends : SPENDING_TRENDS_MOCK);

        // 3. Lucky Digit Data Transformation (0-9)
        const digitCount: Record<string, { frequency: number, wins: number }> = {};
        for(let i=0; i<=9; i++) digitCount[i.toString()] = { frequency: 0, wins: 0 };

        purchases.forEach(p => {
          const numStr = String(p.ticket_number);
          for(let char of numStr) {
            if(digitCount[char]) digitCount[char].frequency += 1;
          }
        });

        wins.forEach(w => {
          const numStr = String(w.ticket_number);
          for(let char of numStr) {
            if(digitCount[char]) digitCount[char].wins += 1;
          }
        });

        const formattedDigits = Object.keys(digitCount).map(digit => ({
          digit,
          frequency: digitCount[digit].frequency,
          wins: digitCount[digit].wins
        }));
        
        // Use real digits if frequency > 0, otherwise fallback
        const hasDigits = formattedDigits.some(d => d.frequency > 0);
        setLuckyDigits(hasDigits ? formattedDigits : DIGIT_ANALYSIS_MOCK);

      } catch (error) {
        console.error("Error fetching personal insights:", error);
        // Fallbacks
        setSpendingTrends(SPENDING_TRENDS_MOCK);
        setLuckyDigits(DIGIT_ANALYSIS_MOCK);
      } finally {
        setLoading(false);
      }
    }

    fetchPersonalInsights();
  }, [timeFilter]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] text-neutral-500">
        <div className="text-center">
          <p className="font-bold animate-pulse text-red-600">🔮 กำลังเปิดตำราและดึงข้อมูลจากระบบ...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-4">
      {/* Header Section with Tab Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-serif text-red-700">Personal Insights</h2>
          <p className="text-neutral-500 text-sm mt-0.5">
            {activeTab === 'profile' 
              ? 'Your personalized member dashboard' 
              : 'Comprehensive analytics of your lottery journey'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-neutral-200 shadow-sm">
            <button 
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'analytics' 
                  ? 'bg-red-600 text-white shadow-md shadow-red-200' 
                  : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <BarChart3 size={14} />
              Analytics
              {!isPremiumUnlocked && <Lock size={11} className="opacity-60" />}
            </button>
            <button 
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'profile' 
                  ? 'bg-red-600 text-white shadow-md shadow-red-200' 
                  : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <User size={14} />
              Profile
            </button>
          </div>

          {activeTab === 'analytics' && (
            <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-neutral-200 shadow-sm">
              <button 
                onClick={() => setTimeFilter('6months')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  timeFilter === '6months' 
                    ? 'bg-red-600 text-white shadow-md shadow-red-200' 
                    : 'text-neutral-400 hover:text-neutral-600'
                }`}
              >
                6 Months
              </button>
              <button 
                onClick={() => setTimeFilter('lifetime')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  timeFilter === 'lifetime' 
                    ? 'bg-red-600 text-white shadow-md shadow-red-200' 
                    : 'text-neutral-400 hover:text-neutral-600'
                }`}
              >
                Lifetime
              </button>
            </div>
          )}
        </div>
      </div>

      {activeTab === 'profile' ? (
       <MemberProfile 
          addToCart={addToCart} 
          userProfile={userProfile} 
          realStats={realStats}
          purchasesData={rawPurchases}
          winsData={rawWins}
          isPremium={isPremiumUnlocked}
          onUpgrade={() => { setShowPaymentModal(true); setPaymentStep('confirm'); }}
        />
      ) : (
        <div className="space-y-4">
          {/* Member Profile Overview */}
          <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-xl p-4 text-white shadow-lg">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-red-200 text-[10px] font-bold uppercase tracking-widest mb-0.5">Member Since</p>
                <h3 className="text-lg font-black">{realStats.memberSince}</h3>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-lg px-2.5 py-1">
                <div className="flex items-center gap-1.5">
                  <Star className="text-yellow-300" size={14} fill="currentColor" />
                  <span className="font-black text-xs">Gold Tier</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2.5">
                <div className="flex items-center gap-1 mb-0.5">
                  <Package size={12} className="text-red-200" />
                  <p className="text-[9px] font-bold text-red-200 uppercase">Total Tickets</p>
                </div>
                <p className="text-lg font-black">{realStats.totalTickets}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2.5">
                <div className="flex items-center gap-1 mb-0.5">
                  <Wallet size={12} className="text-red-200" />
                  <p className="text-[9px] font-bold text-red-200 uppercase">Total Spent</p>
                </div>
                <p className="text-lg font-black">฿{realStats.totalSpent.toLocaleString()}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2.5">
                <div className="flex items-center gap-1 mb-0.5">
                  <Trophy size={12} className="text-red-200" />
                  <p className="text-[9px] font-bold text-red-200 uppercase">Total Wins</p>
                </div>
                <p className="text-lg font-black">฿{realStats.totalWins.toLocaleString()}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2.5">
                <div className="flex items-center gap-1 mb-0.5">
                  <TrendingUp size={12} className="text-red-200" />
                  <p className="text-[9px] font-bold text-red-200 uppercase">ROI</p>
                </div>
                <p className="text-lg font-black text-green-300">{realStats.roi}</p>
              </div>
            </div>
          </div>

          {/* Premium Status Bar (when active) */}
          {isPremiumUnlocked && subscriptionExpiry && (
            <div className="flex items-center gap-3 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-xl px-4 py-2.5 shadow-sm">
              <div className="w-7 h-7 bg-amber-400 rounded-full flex items-center justify-center flex-shrink-0">
                <Crown size={14} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black text-amber-800">Premium Analytics Active</p>
                <p className="text-[10px] text-amber-600">
                  หมดอายุ {new Date(subscriptionExpiry).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
              <span className="text-[10px] font-black text-amber-700 bg-amber-100 px-2 py-1 rounded-full whitespace-nowrap">฿69/เดือน</span>
            </div>
          )}

          {/* Premium Unlock Card (when locked) */}
          {!isPremiumUnlocked && (
            <div className="bg-gradient-to-br from-sky-500 to-blue-600 rounded-2xl p-8 text-white shadow-2xl border-4 border-white">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
                <Crown size={32} className="text-blue-600" />
              </div>
              <h3 className="text-2xl font-black text-white mb-2 text-center">Premium Analytics</h3>
              <p className="text-white/90 text-sm mb-6 text-center">
                Unlock comprehensive data insights and AI-powered predictions to maximize your winning potential!
              </p>
              <ul className="text-left text-white/90 text-sm mb-6 space-y-2 max-w-md mx-auto">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-white flex-shrink-0" />
                  <span>Complete spending &amp; winning trends</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-white flex-shrink-0" />
                  <span>AI win projection forecasts</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-white flex-shrink-0" />
                  <span>Detailed financial breakdowns</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-white flex-shrink-0" />
                  <span>Lucky digit heatmaps &amp; patterns</span>
                </li>
              </ul>
              <button 
                onClick={() => { setShowPaymentModal(true); setPaymentStep('confirm'); }}
                className="w-full max-w-md mx-auto flex bg-white hover:bg-neutral-100 text-blue-600 py-4 rounded-xl font-black text-sm transition-all items-center justify-center gap-2 shadow-lg"
              >
                <Crown size={18} />
                สมัคร Premium Analytics — ฿69/เดือน
              </button>
            </div>
          )}

          {/* Payment Modal */}
          {showPaymentModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
                {paymentStep === 'confirm' && (
                  <>
                    <div className="bg-gradient-to-br from-blue-600 to-sky-500 p-6 text-white text-center">
                      <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center mx-auto mb-3">
                        <Crown size={28} className="text-blue-600" />
                      </div>
                      <h3 className="text-xl font-black">Premium Analytics</h3>
                      <p className="text-white/80 text-xs mt-1">สมัครสมาชิกรายเดือน</p>
                    </div>
                    <div className="p-6 space-y-4">
                      <div className="bg-neutral-50 rounded-xl p-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-neutral-600">Premium Analytics (1 เดือน)</span>
                          <span className="font-black">฿69</span>
                        </div>
                        <div className="border-t border-neutral-200 pt-2 flex justify-between text-sm font-black">
                          <span>รวม</span>
                          <span className="text-blue-600">฿69</span>
                        </div>
                      </div>
                      <button
                        onClick={handleSubscribe}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-black text-sm transition-all flex items-center justify-center gap-2"
                      >
                        <Zap size={16} />
                        ยืนยันการสมัคร ฿69
                      </button>
                      <button
                        onClick={() => setShowPaymentModal(false)}
                        className="w-full text-neutral-400 hover:text-neutral-600 py-2 text-sm font-bold transition-all"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  </>
                )}

                {paymentStep === 'processing' && (
                  <div className="p-12 text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="font-black text-neutral-900 text-lg">กำลังดำเนินการ...</p>
                    <p className="text-neutral-400 text-sm mt-1">กรุณารอสักครู่</p>
                  </div>
                )}

                {paymentStep === 'success' && (
                  <div className="p-12 text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle2 size={36} className="text-green-600" />
                    </div>
                    <h3 className="text-xl font-black text-neutral-900 mb-2">สำเร็จ! 🎉</h3>
                    <p className="text-neutral-500 text-sm">คุณได้รับสิทธิ์ Premium Analytics แล้ว</p>
                    <p className="text-xs text-neutral-400 mt-2">กำลังเปิดหน้า Analytics...</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Analytics Content */}
          <div className={isPremiumUnlocked ? '' : 'relative'}>
            {!isPremiumUnlocked && (
              <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 rounded-2xl pointer-events-none" />
            )}
          
          <div className={!isPremiumUnlocked ? 'blur-sm pointer-events-none' : ''}>
            {/* Spending vs Winnings Trend */}
            <div className="bg-white border border-neutral-200 rounded-lg p-3 shadow-sm mb-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-bold text-sm">Spending vs Winnings</h3>
                  <p className="text-[9px] text-neutral-400 mt-0.5">Monthly investment and returns comparison</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <span className="text-[9px] font-bold text-neutral-500">Winnings</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-neutral-300" />
                    <span className="text-[9px] font-bold text-neutral-500">Spending</span>
                  </div>
                </div>
              </div>
              <div style={{ width: '100%', height: '160px' }}>
                {isMounted && (
                  <ResponsiveContainer width="100%" height={160}>
                    <LineChart data={spendingTrends} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#666', fontWeight: 600}} dy={5} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#999'}} />
                      <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '11px' }} />
                      <Line type="monotone" dataKey="spent" stroke="#d4d4d4" strokeWidth={2} dot={{ fill: '#d4d4d4', r: 3 }} />
                      <Line type="monotone" dataKey="won" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444', r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Win Projection Chart (Mock Data Kept Intact) */}
            <div className="bg-white border border-neutral-200 rounded-lg p-3 shadow-sm mb-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-bold text-sm">Win Projection Analysis</h3>
                  <p className="text-[9px] text-neutral-400 mt-0.5">AI-powered prediction of potential wins</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-green-600" />
                    <span className="text-[9px] font-bold text-neutral-500">Actual</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-purple-500" />
                    <span className="text-[9px] font-bold text-neutral-500">Projected</span>
                  </div>
                </div>
              </div>
              <div style={{ width: '100%', height: '180px' }}>
                {isMounted && (
                  <ResponsiveContainer width="100%" height={180}>
                    <AreaChart data={WIN_PROJECTION} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#16a34a" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorProjected" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorRange" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#c084fc" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#c084fc" stopOpacity={0.05}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="draw" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#666', fontWeight: 600}} dy={5} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 9, fill: '#999'}} />
                      <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '11px' }} />
                      <Area type="monotone" dataKey="upper" stroke="none" fill="url(#colorRange)" fillOpacity={1}/>
                      <Area type="monotone" dataKey="lower" stroke="none" fill="#fff" fillOpacity={1}/>
                      <Area type="monotone" dataKey="actual" stroke="#16a34a" strokeWidth={2} fill="url(#colorActual)" dot={{ fill: '#16a34a', r: 3, strokeWidth: 0 }}/>
                      <Area type="monotone" dataKey="projected" stroke="#a855f7" strokeWidth={2} strokeDasharray="4 4" fill="url(#colorProjected)" dot={{ fill: '#a855f7', r: 3, strokeWidth: 0 }}/>
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Financial Waterfall Chart (Mock Data Kept Intact) */}
            <div className="bg-white border border-neutral-200 rounded-lg p-3 shadow-sm mb-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-bold text-sm">Financial Bridge Analysis</h3>
                  <p className="text-[9px] text-neutral-400 mt-0.5">Step-by-step ROI breakdown</p>
                </div>
              </div>
              <div style={{ width: '100%', height: '220px' }}>
                {isMounted && (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={WATERFALL_DATA} margin={{ top: 15, right: 10, left: 0, bottom: 30 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 8, fill: '#666'}} angle={-12} textAnchor="end" height={60} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 9, fill: '#999'}} />
                      <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '11px' }} />
                      <Bar dataKey="start" stackId="a" fill="transparent" />
                      <Bar dataKey="displayValue" stackId="a" radius={[3, 3, 0, 0]}>
                        {WATERFALL_DATA.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} opacity={entry.isTotal ? 0.9 : 0.8} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Category Breakdown & Radar (Mock Data Kept Intact) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-4">
              <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm">
                <div className="mb-5">
                  <h3 className="font-bold text-base">Purchase Distribution</h3>
                </div>
                <div className="flex items-center justify-center">
                  <div style={{ width: '220px', height: '220px' }}>
                    {isMounted && (
                      <ResponsiveContainer width={220} height={220}>
                        <PieChart>
                          <Pie data={PURCHASE_BREAKDOWN} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                            {PURCHASE_BREAKDOWN.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '12px' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {PURCHASE_BREAKDOWN.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                      <div className="flex-1">
                        <p className="text-xs font-bold text-neutral-700">{item.name}</p>
                        <p className="text-[10px] text-neutral-400">฿{item.value} ({item.percentage}%)</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm">
                <div className="mb-5">
                  <h3 className="font-bold text-base">Strategy Preference</h3>
                </div>
                <div style={{ width: '100%', height: '240px' }}>
                  {isMounted && (
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={PATTERN_DATA}>
                        <PolarGrid stroke="#e5e5e5" />
                        <PolarAngleAxis dataKey="category" tick={{fontSize: 10, fill: '#666'}} />
                        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{fontSize: 9}} />
                        <Radar name="Preference" dataKey="score" stroke="#ef4444" fill="#ef4444" fillOpacity={0.5} strokeWidth={2} />
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '12px' }} />
                      </RadarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>

            {/* Lucky Digit Analysis & Favorite Numbers */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 relative mb-4">
              {/* Lucky Digit Heatmap (Real Data) */}
              <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm">
                <div className="mb-4">
                  <h3 className="font-bold text-base">Lucky Digit Analysis</h3>
                  <p className="text-[10px] text-neutral-400 mt-0.5">Win frequency by individual digit (0-9)</p>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {luckyDigits.map((item) => {
                    const winRate = item.frequency > 0 ? item.wins / item.frequency : 0;
                    const intensity = Math.min(winRate * 200, 100);
                    return (
                      <div 
                        key={item.digit} 
                        className="aspect-square rounded-lg flex flex-col items-center justify-center border-2 transition-all hover:scale-105 cursor-pointer"
                        style={{
                          backgroundColor: `rgba(239, 68, 68, ${intensity / 100})`,
                          borderColor: intensity > 30 ? '#ef4444' : '#e5e5e5'
                        }}
                      >
                        <p className="text-xl font-black" style={{ color: intensity > 50 ? '#fff' : '#000' }}>{item.digit}</p>
                        <p className="text-[10px] font-bold mt-0.5" style={{ color: intensity > 50 ? '#fecaca' : '#737373' }}>
                          {item.wins}/{item.frequency}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Favorite Numbers Bar Chart (Mock Data Kept Intact) */}
              <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm">
                <div className="mb-5">
                  <h3 className="font-bold text-base">Most Purchased Numbers</h3>
                  <p className="text-[10px] text-neutral-400 mt-0.5">Your go-to number combinations</p>
                </div>
                <div style={{ width: '100%', height: '220px' }}>
                  {isMounted && (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={NUMBER_FREQUENCY} layout="vertical" margin={{ left: 10, right: 10, bottom: 0, top: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="num" type="category" axisLine={false} tickLine={false} tick={{fontSize: 13, fontWeight: 'bold', fill: '#333'}} />
                        <Tooltip cursor={{fill: '#fef2f2'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '12px' }} />
                        <Bar dataKey="count" fill="#ef4444" radius={[0, 6, 6, 0]} barSize={20}>
                          {NUMBER_FREQUENCY.map((entry, index) => (
                            <Cell key={`cell-${index}`} fillOpacity={1 - index * 0.12} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>

          </div>
          </div>
        </div>
      )}
    </div>
  );
}