import React, { useState } from 'react';
import { 
  X, 
  Award, 
  Sparkles, 
  TrendingUp, 
  Gift, 
  History, 
  User as UserIcon, 
  Phone, 
  MapPin, 
  Mail, 
  Copy, 
  Check, 
  Share2, 
  MessageCircle, 
  ChevronRight,
  Info,
  Calendar,
  Ticket,
  ChevronDown,
  Edit2,
  Save,
  QrCode,
  Truck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Order, Coupon } from '../types';

interface LoyaltyProgramProps {
  user: User;
  orders: Order[];
  coupons: Coupon[];
  onClose: () => void;
  onUserUpdate: (updatedUser: User) => void;
  onAddCoupon: (coupon: Coupon) => void;
  onTrackOrder?: (orderId: string) => void;
}

export default function LoyaltyProgram({
  user,
  orders,
  coupons,
  onClose,
  onUserUpdate,
  onAddCoupon,
  onTrackOrder
}: LoyaltyProgramProps) {
  
  // Tabs: 'dashboard' | 'history' | 'profile'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'profile'>('dashboard');
  
  // Profile edit states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editEmail, setEditEmail] = useState(user.email);
  const [editPhone, setEditPhone] = useState(user.phoneNumber || '');
  const [editAddress, setEditAddress] = useState(user.address || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Redemption state
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [newlyRedeemedCode, setNewlyRedeemedCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [expandedQrOrderId, setExpandedQrOrderId] = useState<string | null>(null);

  // Filter orders by logged in user
  const userOrders = orders.filter(o => o.customerId === user.id);
  const totalSpent = userOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  // Loyalty Tier Calculation
  const getTierInfo = (points: number) => {
    if (points >= 1000) {
      return {
        name: 'Platinum Elite',
        color: 'from-purple-600 to-indigo-600',
        badgeColor: 'bg-purple-100 text-purple-700 border-purple-200',
        multiplier: '1.5x points',
        iconColor: 'text-purple-600',
        nextTierPoints: 1000,
        progress: 100,
        desc: 'You are at our highest tier! Enjoy maximum points multipliers, free deliveries, and same-day priority dispatch.'
      };
    } else if (points >= 500) {
      return {
        name: 'Gold Star',
        color: 'from-amber-500 to-orange-500',
        badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
        multiplier: '1.25x points',
        iconColor: 'text-amber-500',
        nextTierPoints: 1000,
        progress: ((points - 500) / 500) * 100,
        desc: 'Unlock 1.25x point earnings and priority customer diagnostics on all laptop & mobile screen replacements.'
      };
    } else if (points >= 200) {
      return {
        name: 'Silver Tech',
        color: 'from-slate-400 to-slate-600',
        badgeColor: 'bg-slate-100 text-slate-800 border-slate-200',
        multiplier: '1.1x points',
        iconColor: 'text-slate-500',
        nextTierPoints: 500,
        progress: ((points - 200) / 300) * 100,
        desc: 'Enjoy 1.1x faster points on premium electronics catalog purchases and exclusive members-only coupons.'
      };
    } else {
      return {
        name: 'Bronze Standard',
        color: 'from-[#FF6B00] to-orange-600',
        badgeColor: 'bg-orange-50 text-[#FF6B00] border-orange-100',
        multiplier: '1.0x points',
        iconColor: 'text-[#FF6B00]',
        nextTierPoints: 200,
        progress: (points / 200) * 100,
        desc: 'Standard members earn 1 point for every 10 GHS spent. Reach 200 points to trigger Silver Tech status!'
      };
    }
  };

  const tier = getTierInfo(user.loyaltyPoints);

  // Derive point earning activities list dynamically
  const pointActivities = [
    {
      id: 'welcome',
      type: 'welcome',
      title: 'Welcome Registration Bonus',
      points: 100,
      date: user.createdAt || 'Account Setup',
      icon: '🎁'
    }
  ];

  userOrders.forEach((order) => {
    const pointsEarned = Math.floor(order.totalAmount / 10);
    if (pointsEarned > 0) {
      pointActivities.push({
        id: `order-${order.id}`,
        type: 'order',
        title: `Points from Order #${order.id.slice(-6).toUpperCase()}`,
        points: pointsEarned,
        date: order.createdAt,
        icon: '🛍️'
      });
    }
  });

  // Sort activities: most recent orders first, welcome registration bonus at the bottom
  pointActivities.sort((a, b) => {
    if (a.id === 'welcome') return 1;
    if (b.id === 'welcome') return -1;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  // Rewards catalog definition
  const REWARDS_LIST = [
    {
      id: 'ghs-10',
      title: 'GHS 10 Store Coupon',
      description: 'Exchange 100 points for GHS 10 discount code valid for any smartphones or laptop chargers.',
      cost: 100,
      rewardType: 'ghs-10',
      tag: 'Store Credit'
    },
    {
      id: 'free-delivery',
      title: 'Free Accra Delivery',
      description: 'Get free doorstep MoMo express shipping code anywhere within Accra Greater Region.',
      cost: 150,
      rewardType: 'free-delivery',
      tag: 'Accra Logistics'
    },
    {
      id: 'ghs-30',
      title: 'GHS 30 Premium Coupon',
      description: 'Exchange 250 points for GHS 30 discount code. Best for high-capacity power banks or earbuds.',
      cost: 250,
      rewardType: 'ghs-30',
      tag: 'Store Credit'
    },
    {
      id: 'free-repair',
      title: 'GHS 100 Repair Voucher',
      description: 'Claim a massive GHS 100 voucher code off any hardware screen, battery, or phone diagnostics repair.',
      cost: 400,
      rewardType: 'free-repair',
      tag: 'Repair Service'
    },
    {
      id: 'ghs-75',
      title: 'GHS 75 Megastore Coupon',
      description: 'Exchange 500 points for a mega GHS 75 discount code. Save big on premium laptops and iPhones.',
      cost: 500,
      rewardType: 'ghs-75',
      tag: 'High Value'
    }
  ];

  // Profile Save Action
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          name: editName,
          email: editEmail,
          phoneNumber: editPhone,
          address: editAddress
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          onUserUpdate(data.user);
          setIsEditingProfile(false);
          alert('Profile settings successfully updated on SwiftCom repository!');
        } else {
          alert('Failed to save profile details.');
        }
      }
    } catch (err) {
      console.error(err);
      alert('Error saving profile changes.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Point Redemption Action
  const handleRedeemReward = async (rewardId: string, cost: number) => {
    if (user.loyaltyPoints < cost) {
      alert('You do not have enough loyalty points to claim this reward yet. Shop more electronics to earn points!');
      return;
    }

    if (!confirm(`Are you sure you want to redeem ${cost} loyalty points for this reward?`)) {
      return;
    }

    setRedeemingId(rewardId);
    setNewlyRedeemedCode(null);

    try {
      const res = await fetch('/api/loyalty/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          rewardType: rewardId,
          pointsCost: cost
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          onUserUpdate(data.user);
          onAddCoupon(data.coupon);
          setNewlyRedeemedCode(data.couponCode);
          alert(`Successfully redeemed! Your custom code is ${data.couponCode}. This coupon is now active on your checkout list!`);
        } else {
          alert(data.error || 'Redemption process failed.');
        }
      } else {
        alert('Server error during redemption.');
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to rewards service.');
    } finally {
      setRedeemingId(null);
    }
  };

  // Clipboard Copy Help
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  // Pre-configured referral message
  const shareReferralCode = (channel: 'whatsapp' | 'sms') => {
    const message = `Check out SwiftCom Accra for authentic smartphones & laptops! Register using my referral code ${user.referralCode} to get 150 points instantly. Web: ${window.location.origin}`;
    const encoded = encodeURIComponent(message);
    if (channel === 'whatsapp') {
      window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
    } else {
      window.open(`sms:?&body=${encoded}`, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[92vh] overflow-hidden shadow-2xl border border-gray-100 flex flex-col">
        
        {/* Banner header visual block */}
        <div className={`bg-gradient-to-r ${tier.color} p-6 sm:p-8 text-white relative`}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white transition-all cursor-pointer"
            id="close-loyalty-modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2">
            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-widest uppercase bg-white/20 px-2.5 py-1 rounded-full font-bold">
                SwiftCom Rewards Club
              </span>
              <h2 className="font-display font-black text-2xl sm:text-3xl tracking-tight mt-1.5">
                My Rewards Lounge
              </h2>
              <p className="text-white/80 text-xs font-sans max-w-md">
                Earn GHS points on every checkout or repair scheduler. Exchange points instantly for active checkout discount vouchers.
              </p>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-center sm:text-right min-w-[150px]">
              <p className="text-white/70 text-[10px] uppercase font-mono tracking-wider font-semibold">Your Balance</p>
              <div className="flex items-center justify-center sm:justify-end space-x-1.5 mt-0.5">
                <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
                <span className="text-3xl font-black font-mono leading-none">{user.loyaltyPoints}</span>
              </div>
              <p className="text-white text-[11px] font-bold font-mono tracking-tight mt-1">{tier.name}</p>
            </div>
          </div>
        </div>

        {/* Dashboard Nav Tabs bar */}
        <div className="flex border-b border-gray-200 bg-gray-50 px-4 sm:px-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`py-3.5 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'dashboard'
                ? 'border-[#FF6B00] text-[#FF6B00]'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Rewards Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`py-3.5 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'history'
                ? 'border-[#FF6B00] text-[#FF6B00]'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Order & Points Log ({userOrders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3.5 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'profile'
                ? 'border-[#FF6B00] text-[#FF6B00]'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>Member Profile</span>
          </button>
        </div>

        {/* Main interactive content panel */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8">
          
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
                id="rewards-dashboard-tab"
              >
                {/* Visual progression to next tier card */}
                <div className="p-5 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border border-gray-200/60 shadow-sm space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h3 className="font-display font-extrabold text-sm text-gray-900 flex items-center space-x-1.5">
                        <span>Your Loyalty Tier Status</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${tier.badgeColor}`}>
                          {tier.name}
                        </span>
                      </h3>
                      <p className="text-xs text-gray-500 leading-relaxed max-w-xl">{tier.desc}</p>
                    </div>

                    <div className="text-right text-xs">
                      <p className="font-semibold text-gray-700">Multiplier Benefit</p>
                      <p className="text-[#FF6B00] font-mono font-bold">{tier.multiplier}</p>
                    </div>
                  </div>

                  {/* Progressive Meter */}
                  {user.loyaltyPoints < 1000 ? (
                    <div className="space-y-1.5 pt-2">
                      <div className="flex justify-between text-[11px] text-gray-500 font-medium">
                        <span>{user.loyaltyPoints} points</span>
                        <span>{tier.nextTierPoints} points for next level</span>
                      </div>
                      <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-[#FF6B00] h-full rounded-full transition-all duration-1000 ease-out"
                          style={{ width: `${Math.min(100, tier.progress)}%` }}
                        />
                      </div>
                      <p className="text-[10px] font-mono text-gray-400">
                        *Keep ordering high-spec tech to hit the next multiplier tier.
                      </p>
                    </div>
                  ) : (
                    <div className="pt-2 flex items-center space-x-2 text-emerald-600 font-bold text-xs bg-emerald-50 p-2.5 rounded-xl border border-emerald-100">
                      <Sparkles className="w-4 h-4 text-emerald-500" />
                      <span>Congratulations! You have reached maximum level. Double rewards multiplier activated.</span>
                    </div>
                  )}
                </div>

                {/* Miniature Activity Feed of recent point-earning events */}
                <div className="p-5 bg-white rounded-2xl border border-gray-200/80 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-display font-extrabold text-xs text-gray-950 flex items-center space-x-1.5">
                        <TrendingUp className="w-4 h-4 text-[#FF6B00]" />
                        <span>Recent Points Earning Activity</span>
                      </h4>
                      <p className="text-[10px] text-gray-400 font-sans mt-0.5">
                        Ledger of your earned points and system rewards transactions.
                      </p>
                    </div>
                    <span className="text-[10px] font-mono bg-orange-50 text-[#FF6B00] border border-orange-100 px-2 py-0.5 rounded-full font-bold">
                      {pointActivities.length} {pointActivities.length === 1 ? 'event' : 'events'}
                    </span>
                  </div>

                  <div className="divide-y divide-gray-100 max-h-[160px] overflow-y-auto pr-1">
                    {pointActivities.map((act) => (
                      <div key={act.id} className="py-2.5 flex items-center justify-between text-xs text-left first:pt-0 last:pb-0">
                        <div className="flex items-center space-x-2.5">
                          <span className="text-sm">{act.icon}</span>
                          <div>
                            <p className="font-bold text-gray-900 text-[11px]">{act.title}</p>
                            <div className="flex items-center space-x-1.5 text-[9.5px] text-gray-400 mt-0.5">
                              <Calendar className="w-3 h-3 text-gray-300" />
                              <span className="font-mono">{act.date}</span>
                            </div>
                          </div>
                        </div>
                        <span className="font-mono font-extrabold text-[#FF6B00] bg-orange-50/60 border border-orange-100 px-2.5 py-1 rounded-xl text-[10.5px]">
                          +{act.points} pts
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Newly redeemed coupon alert container */}
                {newlyRedeemedCode && (
                  <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-4 bg-orange-50 rounded-2xl border-2 border-dashed border-[#FF6B00] flex flex-col sm:flex-row items-center justify-between gap-4"
                  >
                    <div className="flex items-center space-x-3 text-left">
                      <div className="p-2 rounded-full bg-orange-100 text-[#FF6B00]">
                        <Ticket className="w-6 h-6 animate-bounce" />
                      </div>
                      <div>
                        <h4 className="font-display font-black text-sm text-gray-900">Reward Voucher Claimed!</h4>
                        <p className="text-xs text-gray-500">Copy this code and paste it on checkout to redeem.</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                      <div className="bg-white font-mono font-bold text-xs px-3.5 py-2 rounded-xl border border-gray-200 text-gray-800 shadow-sm">
                        {newlyRedeemedCode}
                      </div>
                      <button
                        onClick={() => copyToClipboard(newlyRedeemedCode)}
                        className="bg-[#FF6B00] hover:bg-[#E05E00] text-white p-2 py-2 px-3 rounded-xl font-bold text-xs flex items-center space-x-1 transition-all"
                      >
                        {copiedCode === newlyRedeemedCode ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Code</span>
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Redeem Rewards Catalog Section */}
                <div className="space-y-4">
                  <div>
                    <h3 className="font-display font-extrabold text-sm text-gray-950 flex items-center space-x-2">
                      <Gift className="w-4.5 h-4.5 text-[#FF6B00]" />
                      <span>Redeemable Loyalty Voucher Rewards</span>
                    </h3>
                    <p className="text-xs text-gray-500 font-sans">
                      Select any rewards pack. Redeeming instantly updates the database and prepares your checkout coupon.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {REWARDS_LIST.map((reward) => {
                      const canAfford = user.loyaltyPoints >= reward.cost;
                      return (
                        <div 
                          key={reward.id}
                          className={`p-4 bg-white rounded-2xl border transition-all flex flex-col justify-between ${
                            canAfford 
                              ? 'border-gray-200 hover:border-[#FF6B00]/40 hover:shadow-md' 
                              : 'border-gray-100 bg-gray-50/50'
                          }`}
                        >
                          <div className="space-y-1.5 text-left">
                            <div className="flex justify-between items-start">
                              <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md">
                                {reward.tag}
                              </span>
                              <span className="text-xs font-mono font-bold text-[#FF6B00] bg-orange-50 px-2 py-0.5 rounded-full">
                                {reward.cost} pts
                              </span>
                            </div>
                            <h4 className="font-display font-extrabold text-xs text-gray-900">{reward.title}</h4>
                            <p className="text-[10.5px] text-gray-500 leading-normal">{reward.description}</p>
                          </div>

                          <div className="pt-3 mt-3 border-t border-gray-100 flex items-center justify-between">
                            <span className="text-[10px] font-mono text-gray-400 font-semibold">
                              {canAfford ? 'Available instantly' : `Requires ${reward.cost - user.loyaltyPoints} more points`}
                            </span>
                            
                            <button
                              disabled={!canAfford || redeemingId === reward.id}
                              onClick={() => handleRedeemReward(reward.rewardType, reward.cost)}
                              className={`text-[10px] font-bold px-3 py-2 rounded-xl transition-all flex items-center space-x-1 ${
                                canAfford
                                  ? 'bg-[#FF6B00] hover:bg-[#E05E00] text-white shadow-sm cursor-pointer'
                                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              }`}
                            >
                              {redeemingId === reward.id ? (
                                <span>Redeeming...</span>
                              ) : (
                                <>
                                  <Ticket className="w-3 h-3" />
                                  <span>Redeem Code</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Referral Hub Card */}
                <div className="p-5 bg-gradient-to-r from-orange-600/5 to-[#FF6B00]/5 rounded-2xl border border-orange-200/50 space-y-3">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1 text-left">
                      <h4 className="font-display font-extrabold text-sm text-orange-950 flex items-center space-x-1.5">
                        <Share2 className="w-4.5 h-4.5 text-[#FF6B00]" />
                        <span>Ghanaian Friends Referral Engine</span>
                      </h4>
                      <p className="text-xs text-orange-900/80 leading-relaxed max-w-lg">
                        Invite family and friends in Accra. Share your code to award them <strong className="font-bold">50 bonus points</strong> upon sign up. When they checkout, you automatically score <strong className="font-bold">150 reward points</strong>!
                      </p>
                    </div>

                    <div className="bg-white p-3.5 rounded-xl border border-orange-200 shadow-inner flex flex-col items-center justify-center min-w-[140px] w-full sm:w-auto">
                      <p className="text-[9px] uppercase font-mono tracking-wider text-gray-400 font-bold">Your Referral Code</p>
                      <p className="font-mono font-black text-base text-gray-900 mt-0.5">{user.referralCode || 'SWIFTREF'}</p>
                      
                      <button
                        onClick={() => copyToClipboard(user.referralCode || 'SWIFTREF')}
                        className="text-[9px] font-bold text-[#FF6B00] hover:underline mt-1 flex items-center space-x-0.5"
                      >
                        {copiedCode === user.referralCode ? (
                          <>
                            <Check className="w-2.5 h-2.5" />
                            <span>Copied Code</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-2.5 h-2.5" />
                            <span>Copy Referral</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-orange-100">
                    <span className="text-[10px] text-orange-850/70 font-semibold mr-1">Share via:</span>
                    <button
                      onClick={() => shareReferralCode('whatsapp')}
                      className="bg-[#25D366]/10 hover:bg-[#25D366]/20 text-emerald-800 text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-all cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>WhatsApp Group</span>
                    </button>

                    <button
                      onClick={() => shareReferralCode('sms')}
                      className="bg-blue-50 hover:bg-blue-100 text-blue-800 text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-all cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 text-blue-500" />
                      <span>Accra SMS Contacts</span>
                    </button>
                  </div>
                </div>

              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
                id="rewards-history-tab"
              >
                <div>
                  <h3 className="font-display font-extrabold text-sm text-gray-950 flex items-center space-x-2">
                    <History className="w-4.5 h-4.5 text-[#FF6B00]" />
                    <span>Purchase History & Point Calculation Log</span>
                  </h3>
                  <p className="text-xs text-gray-500 font-sans">
                    Detailed ledger of points earned on SwiftCom checkouts (+1 Loyalty Point per 10 GHS spent).
                  </p>
                </div>

                {userOrders.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-2xl border border-gray-150 space-y-2">
                    <History className="w-10 h-10 mx-auto text-gray-300" />
                    <p className="text-xs text-gray-500 font-sans">You haven't placed any electronic orders with this account yet.</p>
                    <p className="text-[10px] text-gray-400 font-sans">Your 100 registration bonus points are pre-loaded in your active wallet!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {userOrders.map((order) => {
                      const pointsEarned = Math.floor(order.totalAmount / 10);
                      const isQrOpen = expandedQrOrderId === order.id;
                      return (
                        <div 
                          key={order.id}
                          className="bg-white rounded-2xl border border-gray-200 overflow-hidden text-xs flex flex-col shadow-sm"
                        >
                          <div className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="space-y-1 text-left flex-1">
                              <div className="flex items-center space-x-2">
                                <span className="font-mono font-bold text-gray-900">{order.id}</span>
                                <span className={`text-[9px] px-2 py-0.5 rounded-md font-bold ${
                                  order.orderStatus === 'Delivered' 
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                    : 'bg-orange-50 text-[#FF6B00] border border-orange-100'
                                }`}>
                                  {order.orderStatus}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-gray-500">
                                <span className="flex items-center space-x-1">
                                  <Calendar className="w-3 h-3 text-gray-400" />
                                  <span>{order.createdAt}</span>
                                </span>
                                <span>•</span>
                                <span>Items: {order.items.reduce((acc, item) => acc + item.quantity, 0)}</span>
                                <span>•</span>
                                <span className="font-semibold text-gray-800">Total: GHS {order.totalAmount.toLocaleString()}</span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-gray-150">
                              {onTrackOrder && (
                                <button
                                  onClick={() => onTrackOrder(order.id)}
                                  className="px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 font-bold text-[10px] flex items-center space-x-1 cursor-pointer transition-all"
                                  title="Track real-time shipment status"
                                >
                                  <Truck className="w-3.5 h-3.5 text-[#FF6B00]" />
                                  <span>Track Shipping</span>
                                </button>
                              )}

                              <button
                                onClick={() => setExpandedQrOrderId(isQrOpen ? null : order.id)}
                                className={`px-3 py-2 rounded-xl border font-bold text-[10px] flex items-center space-x-1 cursor-pointer transition-all ${
                                  isQrOpen
                                    ? 'bg-[#FF6B00] border-[#FF6B00] text-white shadow-sm'
                                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                                }`}
                                title="Toggle In-Store Scan QR Code"
                              >
                                <QrCode className="w-3.5 h-3.5" />
                                <span>{isQrOpen ? 'Hide QR' : 'In-Store Pickup QR'}</span>
                              </button>

                              <div className="flex items-center space-x-2 bg-orange-50/70 border border-orange-100 px-3 py-1.5 rounded-xl">
                                <Sparkles className="w-3.5 h-3.5 text-[#FF6B00]" />
                                <div className="text-left">
                                  <p className="text-[8.5px] text-gray-400 font-mono leading-none">Earned Points</p>
                                  <p className="font-mono font-bold text-xs text-[#FF6B00] mt-0.5">+{pointsEarned} Points</p>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Expandable Pickup QR Code view */}
                          <AnimatePresence initial={false}>
                            {isQrOpen && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="bg-gray-50 border-t border-gray-100 overflow-hidden"
                              >
                                <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5 text-left">
                                  <div className="bg-white p-3 rounded-2xl border border-gray-200/80 shadow-md flex-shrink-0">
                                    <img
                                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                                        JSON.stringify({
                                          orderId: order.id,
                                          customer: user.name,
                                          total: order.totalAmount,
                                          status: order.orderStatus,
                                          loc: 'Accra Greater Region Store'
                                        })
                                      )}`}
                                      alt="Order Pickup QR Code"
                                      className="w-28 h-28 object-contain"
                                      referrerPolicy="no-referrer"
                                    />
                                  </div>

                                  <div className="space-y-2 flex-1">
                                    <div className="flex items-center space-x-1.5 text-[#FF6B00] font-bold text-[10px] uppercase tracking-wider">
                                      <QrCode className="w-3.5 h-3.5" />
                                      <span>Accra In-Store Scanner Code</span>
                                    </div>
                                    <h5 className="font-display font-black text-gray-900 text-xs">
                                      In-Store Verification & Priority Pickup
                                    </h5>
                                    <p className="text-[10.5px] text-gray-500 leading-relaxed font-sans">
                                      Present this unique verification code to our representative at the Accra flagship store.
                                      They will scan this QR code to instantly verify your payment, fetch your devices from the catalog repository, and hand them over safely.
                                    </p>
                                    <div className="bg-white/80 p-2.5 rounded-xl border border-dashed border-gray-200 font-mono text-[9.5px] text-gray-600 space-y-0.5">
                                      <p><span className="font-semibold text-gray-800">Scan ID:</span> {order.id.toUpperCase()}</p>
                                      <p><span className="font-semibold text-gray-800">Holder:</span> {user.name}</p>
                                      <p><span className="font-semibold text-gray-800">Items:</span> {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}</p>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}

                    <div className="p-4 bg-gray-100 rounded-2xl text-[11px] text-gray-500 flex items-center justify-between font-medium">
                      <span>Total Registered Electronics Spend:</span>
                      <span className="font-mono font-bold text-gray-950">GHS {totalSpent.toLocaleString()}</span>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'profile' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5"
                id="rewards-profile-tab"
              >
                <div>
                  <h3 className="font-display font-extrabold text-sm text-gray-950 flex items-center space-x-2">
                    <UserIcon className="w-4.5 h-4.5 text-[#FF6B00]" />
                    <span>SwiftCom Member Profile Area</span>
                  </h3>
                  <p className="text-xs text-gray-500 font-sans">
                    Review or update your Accra delivery preferences and MoMo payment records.
                  </p>
                </div>

                {isEditingProfile ? (
                  <form onSubmit={handleSaveProfile} className="space-y-4 p-5 bg-gray-50 rounded-2xl border border-gray-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Name */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Full Name</label>
                        <div className="relative">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            required
                            className="w-full px-3 py-2.5 pl-9 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20"
                          />
                          <UserIcon className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-400" />
                        </div>
                      </div>

                      {/* Email */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Email Address</label>
                        <div className="relative">
                          <input
                            type="email"
                            value={editEmail}
                            onChange={(e) => setEditEmail(e.target.value)}
                            required
                            className="w-full px-3 py-2.5 pl-9 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20"
                          />
                          <Mail className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-400" />
                        </div>
                      </div>

                      {/* Phone */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">MoMo Phone Number</label>
                        <div className="relative">
                          <input
                            type="tel"
                            value={editPhone}
                            onChange={(e) => setEditPhone(e.target.value)}
                            className="w-full px-3 py-2.5 pl-9 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20"
                          />
                          <Phone className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-400" />
                        </div>
                      </div>

                      {/* Address */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Accra Delivery Address</label>
                        <div className="relative">
                          <input
                            type="text"
                            value={editAddress}
                            onChange={(e) => setEditAddress(e.target.value)}
                            className="w-full px-3 py-2.5 pl-9 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20"
                          />
                          <MapPin className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-400" />
                        </div>
                      </div>

                    </div>

                    <div className="flex justify-end space-x-2.5 pt-3 border-t border-gray-200">
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="bg-white hover:bg-gray-100 text-gray-600 font-bold text-xs px-4 py-2 rounded-xl border border-gray-200 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSavingProfile}
                        className="bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold text-xs px-5 py-2 rounded-xl transition-all shadow-md flex items-center space-x-1"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{isSavingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <div className="p-5 bg-white rounded-2xl border border-gray-200 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-xs text-left">
                        
                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider">Full Name</span>
                          <p className="font-bold text-gray-900">{user.name}</p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider">Email Address</span>
                          <p className="font-bold text-gray-900">{user.email}</p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider">MoMo Phone Number</span>
                          <p className="font-bold text-gray-900">{user.phoneNumber || 'Not configured'}</p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider">Accra Delivery Address</span>
                          <p className="font-bold text-gray-900">{user.address || 'Not configured'}</p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider">Referral Code</span>
                          <p className="font-mono font-bold text-[#FF6B00]">{user.referralCode}</p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider">Club Tier Level</span>
                          <p className="font-bold text-gray-900 flex items-center space-x-1">
                            <Award className="w-3.5 h-3.5 text-[#FF6B00]" />
                            <span>{tier.name}</span>
                          </p>
                        </div>

                      </div>

                      <div className="pt-4 border-t border-gray-150 flex justify-end">
                        <button
                          onClick={() => {
                            setEditName(user.name);
                            setEditEmail(user.email);
                            setEditPhone(user.phoneNumber || '');
                            setEditAddress(user.address || '');
                            setIsEditingProfile(true);
                          }}
                          className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs px-4 py-2.5 rounded-xl border border-gray-200 transition-all flex items-center space-x-1.5 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit Delivery Profile</span>
                        </button>
                      </div>
                    </div>

                    {/* Active vouchers list section */}
                    <div className="space-y-3">
                      <h4 className="font-display font-extrabold text-xs text-gray-950 flex items-center space-x-1.5 text-left">
                        <Ticket className="w-4 h-4 text-[#FF6B00]" />
                        <span>Your Unused Redeemed Loyalty Vouchers</span>
                      </h4>
                      
                      {coupons.filter(c => c.code.startsWith('REWARD-')).length === 0 ? (
                        <p className="text-[11px] text-gray-400 text-left bg-gray-50 p-4 rounded-xl border border-gray-150">
                          No active redeemed rewards vouchers yet. Exchange points on the dashboard tab to populate custom codes here!
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {coupons.filter(c => c.code.startsWith('REWARD-')).map(c => (
                            <div 
                              key={c.code}
                              className="p-3 bg-orange-50/50 rounded-xl border border-orange-200/50 flex justify-between items-center text-xs text-left"
                            >
                              <div>
                                <p className="font-mono font-bold text-gray-900">{c.code}</p>
                                <p className="text-[9px] text-orange-700 font-bold mt-0.5">Value: GHS {c.value} | Unused</p>
                              </div>

                              <button
                                onClick={() => copyToClipboard(c.code)}
                                className="p-1.5 px-2.5 rounded-lg bg-white border border-gray-200 text-gray-700 hover:text-orange-600 font-bold text-[10px] flex items-center space-x-1"
                              >
                                {copiedCode === c.code ? (
                                  <>
                                    <Check className="w-2.5 h-2.5 text-emerald-600" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-2.5 h-2.5" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>
    </div>
  );
}
