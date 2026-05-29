import React, { useState } from 'react';
import { Users, MessageSquare, Phone, Mail, Star, TrendingUp, DollarSign, ShoppingCart, Filter, Search, MoreVertical, Eye } from 'lucide-react';

const CUSTOMER_DATA = [
  {
    id: 1,
    name: 'Somchai Thananon',
    email: 'somchai.t@email.com',
    phone: '+66 81 234 5678',
    totalPurchases: 45,
    totalSpent: '฿3,600',
    lastPurchase: '2 days ago',
    favoriteCategory: '2-Digit',
    status: 'vip',
    avatar: '👨'
  },
  {
    id: 2,
    name: 'Nattaya Pimchan',
    email: 'nattaya.p@email.com',
    phone: '+66 82 345 6789',
    totalPurchases: 28,
    totalSpent: '฿2,240',
    lastPurchase: '1 day ago',
    favoriteCategory: '3-Digit Front',
    status: 'active',
    avatar: '👩'
  },
  {
    id: 3,
    name: 'Kittipong Saetang',
    email: 'kittipong.s@email.com',
    phone: '+66 83 456 7890',
    totalPurchases: 67,
    totalSpent: '฿5,360',
    lastPurchase: 'Today',
    favoriteCategory: '6-Digit',
    status: 'vip',
    avatar: '👨'
  },
  {
    id: 4,
    name: 'Pranee Wongsuwan',
    email: 'pranee.w@email.com',
    phone: '+66 84 567 8901',
    totalPurchases: 12,
    totalSpent: '฿960',
    lastPurchase: '5 days ago',
    favoriteCategory: 'AI Smart Pick',
    status: 'regular',
    avatar: '👩'
  },
  {
    id: 5,
    name: 'Arun Chaiyaporn',
    email: 'arun.c@email.com',
    phone: '+66 85 678 9012',
    totalPurchases: 34,
    totalSpent: '฿2,720',
    lastPurchase: '3 days ago',
    favoriteCategory: '3-Digit Back',
    status: 'active',
    avatar: '👨'
  }
];

export function CustomerChannel() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<typeof CUSTOMER_DATA[0] | null>(null);

  const totalCustomers = CUSTOMER_DATA.length;
  const vipCustomers = CUSTOMER_DATA.filter(c => c.status === 'vip').length;
  const totalRevenue = CUSTOMER_DATA.reduce((sum, c) => sum + parseInt(c.totalSpent.replace(/[^\d]/g, '')), 0);
  const avgPurchase = Math.round(totalRevenue / CUSTOMER_DATA.reduce((sum, c) => sum + c.totalPurchases, 0));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-neutral-900">Customer Channel</h2>
          <p className="text-neutral-500 mt-1">Connect with your customers and track their activity</p>
        </div>
        <div className="flex gap-3">
          <button className="px-6 py-3 border border-neutral-300 hover:border-red-600 rounded-xl transition-all flex items-center gap-2 text-neutral-600 hover:text-red-600">
            <MessageSquare size={18} />
            <span className="font-bold text-sm">Message All</span>
          </button>
          <button className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl transition-all shadow-lg shadow-red-200 active:scale-95 flex items-center gap-2">
            <Users size={18} />
            <span className="font-bold text-sm">Add Customer</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white border border-neutral-200 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-50 rounded-xl">
              <Users className="text-blue-600" size={24} />
            </div>
            <Star className="text-amber-400 fill-amber-400" size={20} />
          </div>
          <h4 className="text-neutral-500 text-sm font-medium">Total Customers</h4>
          <div className="text-2xl font-bold mt-1">{totalCustomers}</div>
        </div>

        <div className="bg-white border border-neutral-200 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-amber-50 rounded-xl">
              <Star className="text-amber-600" size={24} />
            </div>
            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">VIP</span>
          </div>
          <h4 className="text-neutral-500 text-sm font-medium">VIP Customers</h4>
          <div className="text-2xl font-bold mt-1">{vipCustomers}</div>
        </div>

        <div className="bg-white border border-neutral-200 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-50 rounded-xl">
              <DollarSign className="text-green-600" size={24} />
            </div>
            <TrendingUp className="text-green-600" size={20} />
          </div>
          <h4 className="text-neutral-500 text-sm font-medium">Total Revenue</h4>
          <div className="text-2xl font-bold mt-1">฿{totalRevenue.toLocaleString()}</div>
        </div>

        <div className="bg-white border border-neutral-200 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-red-50 rounded-xl">
              <ShoppingCart className="text-red-600" size={24} />
            </div>
            <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">Avg</span>
          </div>
          <h4 className="text-neutral-500 text-sm font-medium">Avg Purchase</h4>
          <div className="text-2xl font-bold mt-1">฿{avgPurchase}</div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
          <input
            type="text"
            placeholder="Search customers by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-neutral-300 rounded-xl focus:outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100 transition-all"
          />
        </div>
        <button className="px-6 py-3 border border-neutral-300 hover:border-red-600 rounded-xl transition-all flex items-center gap-2 text-neutral-600 hover:text-red-600">
          <Filter size={18} />
          <span className="font-bold text-sm">Filter</span>
        </button>
      </div>

      {/* Customer Table */}
      <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50/50 border-b border-neutral-200">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Customer</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Contact</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400 text-center">Purchases</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400 text-center">Total Spent</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400 text-center">Favorite</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400 text-center">Last Purchase</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400 text-center">Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {CUSTOMER_DATA.map((customer) => (
                <tr key={customer.id} className="hover:bg-red-50/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-red-400 to-red-600 rounded-full flex items-center justify-center text-white text-lg">
                        {customer.avatar}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-neutral-800">{customer.name}</div>
                        <div className="text-xs text-neutral-500">{customer.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Phone size={14} className="text-neutral-400" />
                      <span className="text-sm text-neutral-600">{customer.phone}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-sm font-bold text-neutral-900">{customer.totalPurchases}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-sm font-bold text-green-600">{customer.totalSpent}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-xs font-medium text-neutral-600 bg-neutral-100 px-2 py-1 rounded-full">
                      {customer.favoriteCategory}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-sm text-neutral-600">{customer.lastPurchase}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                      customer.status === 'vip' ? 'bg-amber-50 text-amber-600 border border-amber-200' :
                      customer.status === 'active' ? 'bg-green-50 text-green-600' :
                      'bg-neutral-100 text-neutral-600'
                    }`}>
                      {customer.status === 'vip' ? '⭐ VIP' : customer.status === 'active' ? 'Active' : 'Regular'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button 
                        onClick={() => setSelectedCustomer(customer)}
                        className="p-2 hover:bg-blue-50 rounded-lg transition-colors text-blue-600"
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                      <button className="p-2 hover:bg-green-50 rounded-lg transition-colors text-green-600" title="Message">
                        <MessageSquare size={16} />
                      </button>
                      <button className="p-2 hover:bg-neutral-50 rounded-lg transition-colors text-neutral-400">
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl p-8 text-white flex items-start gap-6 shadow-xl shadow-purple-100">
          <div className="bg-white/20 p-4 rounded-2xl text-white backdrop-blur-md">
            <TrendingUp size={24} />
          </div>
          <div>
            <h4 className="font-black text-purple-200 mb-2 uppercase tracking-widest text-[10px]">Top Customer</h4>
            <h5 className="text-xl font-bold mb-2">Kittipong Saetang</h5>
            <p className="text-sm text-purple-100/80 leading-relaxed">
              Your most valuable customer with <span className="font-bold text-white">67 purchases</span> totaling <span className="font-bold text-white underline">฿5,360</span>. Last purchase was today.
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-neutral-50 to-white rounded-2xl p-8 border border-neutral-100 flex items-start gap-6 shadow-sm">
          <div className="bg-blue-500 p-4 rounded-2xl text-white shadow-lg shadow-blue-100">
            <Star size={24} />
          </div>
          <div>
            <h4 className="font-black text-neutral-900 mb-2 uppercase tracking-widest text-[10px]">Customer Retention</h4>
            <h5 className="text-xl font-bold mb-2">87% Return Rate</h5>
            <p className="text-sm text-neutral-500 leading-relaxed">
              Excellent customer loyalty! <span className="font-bold text-blue-600">87%</span> of your customers make repeat purchases. Keep up the great service!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}