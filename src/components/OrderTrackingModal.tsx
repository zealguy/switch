import React, { useState, useEffect } from 'react';
import { 
  X, 
  Search, 
  Truck, 
  Package, 
  MapPin, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  ShieldCheck,
  CreditCard,
  User as UserIcon,
  Phone,
  Compass
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Order } from '../types';

interface OrderTrackingModalProps {
  orders: Order[];
  onClose: () => void;
  initialOrderId?: string;
}

export default function OrderTrackingModal({
  orders,
  onClose,
  initialOrderId = ''
}: OrderTrackingModalProps) {
  const [searchQuery, setSearchQuery] = useState(initialOrderId);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Handle auto-searching if initialOrderId is passed
  useEffect(() => {
    if (initialOrderId) {
      handleSearch(initialOrderId);
    }
  }, [initialOrderId, orders]);

  const handleSearch = (queryStr: string) => {
    const cleanQuery = queryStr.trim().toUpperCase();
    if (!cleanQuery) {
      setErrorMsg('Please enter a valid Order ID or Tracking Number.');
      setActiveOrder(null);
      setHasSearched(true);
      return;
    }

    // Try to find by ID or tracking number
    const found = orders.find(
      o => o.id.toUpperCase() === cleanQuery || o.trackingNumber?.toUpperCase() === cleanQuery
    );

    if (found) {
      setActiveOrder(found);
      setErrorMsg('');
    } else {
      setActiveOrder(null);
      setErrorMsg(`No order found matching "${cleanQuery}". Please verify your receipt details.`);
    }
    setHasSearched(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(searchQuery);
  };

  // Helper to determine active index for tracker milestones
  const getStatusStepIndex = (status: Order['orderStatus']) => {
    switch (status) {
      case 'Processing': return 0;
      case 'Shipped': return 1;
      case 'Out for Delivery': return 2;
      case 'Delivered': return 3;
      case 'Cancelled': return -1;
      default: return 0;
    }
  };

  // Milestones list
  const steps = [
    { label: 'Processing', desc: 'Order received & package verification at Circle Hub', icon: Package },
    { label: 'Shipped', desc: 'Dispatched from SwiftCom main warehouse', icon: Compass },
    { label: 'Out for Delivery', desc: 'Assigned to Accra dispatch courier rider', icon: Truck },
    { label: 'Delivered', desc: 'Successfully collected or doorstep handed over', icon: CheckCircle2 }
  ];

  // Derive custom Accra localized delivery logs based on order timestamp and status
  const getTrackingLogs = (order: Order) => {
    const logs = [];
    const baseDate = order.createdAt;

    // We can simulate timeline events backward based on status
    const currentStep = getStatusStepIndex(order.orderStatus);

    if (currentStep >= 3) {
      logs.push({
        status: 'Delivered',
        time: '14:35 GMT',
        date: baseDate,
        title: 'Package Handed Over',
        desc: `Delivered safely to recipient at ${order.deliveryAddress}. Thank you for choosing SwiftCom!`,
        location: 'Accra Destination Address'
      });
    }

    if (currentStep >= 2) {
      logs.push({
        status: 'Out for Delivery',
        time: '09:15 GMT',
        date: baseDate,
        title: 'Assigned to Courier Dispatch',
        desc: `Express dispatch rider assigned. Shipment is en route for doorstep courier delivery in Accra Greater Region.`,
        location: 'Accra Logistics Hub'
      });
    }

    if (currentStep >= 1) {
      logs.push({
        status: 'Shipped',
        time: '16:40 GMT',
        date: baseDate,
        title: 'Dispatched from Warehouse',
        desc: `Package processed and sorted. Departed from our primary electronics warehouse at Kwame Nkrumah Circle.`,
        location: 'Circle Store Repository'
      });
    }

    if (currentStep >= 0) {
      logs.push({
        status: 'Processing',
        time: '10:05 GMT',
        date: baseDate,
        title: 'Payment & Order Confirmed',
        desc: `Payment via ${order.paymentMethod} verified successfully. Goods are locked, serialized, and packed in safety bubble wraps.`,
        location: 'SwiftCom Office, Accra'
      });
    }

    if (order.orderStatus === 'Cancelled') {
      logs.unshift({
        status: 'Cancelled',
        time: '11:20 GMT',
        date: baseDate,
        title: 'Order Cancelled',
        desc: 'This order was cancelled. Any associated MoMo refunds will be processed within 24 business hours.',
        location: 'SwiftCom Admin Desk'
      });
    }

    return logs;
  };

  const trackingLogs = activeOrder ? getTrackingLogs(activeOrder) : [];
  const currentStepIndex = activeOrder ? getStatusStepIndex(activeOrder.orderStatus) : 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-hidden shadow-2xl border border-gray-100 flex flex-col">
        
        {/* Banner header visual block */}
        <div className="bg-gradient-to-r from-gray-900 to-slate-800 p-6 text-white relative flex-shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white transition-all cursor-pointer"
            id="close-tracking-modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="space-y-1 text-left mt-2">
            <span className="text-[10px] font-mono tracking-widest uppercase bg-[#FF6B00] text-white px-2.5 py-1 rounded-full font-bold">
              Real-Time Courier Tracking
            </span>
            <h2 className="font-display font-black text-xl sm:text-2xl tracking-tight mt-1.5">
              Track Accra Deliveries
            </h2>
            <p className="text-white/70 text-xs font-sans max-w-md">
              Enter your unique SwiftCom order ID or tracking number to monitor dispatch rider milestones instantly.
            </p>
          </div>
        </div>

        {/* Modal content body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Tracker search form */}
          <form onSubmit={handleFormSubmit} className="space-y-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Enter Order ID (e.g. SWFT-...) or Tracking No."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 pl-11 pr-24 rounded-2xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20 focus:border-[#FF6B00]"
              />
              <Search className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
              <button
                type="submit"
                className="absolute right-2 top-2 bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-sm cursor-pointer"
              >
                Track Now
              </button>
            </div>

            {/* Quick reference for logged in users */}
            {orders.length > 0 && (
              <div className="text-left space-y-1.5">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Your Recent Invoices:</p>
                <div className="flex flex-wrap gap-1.5">
                  {orders.slice(0, 4).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => {
                        setSearchQuery(o.id);
                        handleSearch(o.id);
                      }}
                      className="text-[10px] font-mono font-bold px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-lg hover:border-[#FF6B00]/40 hover:bg-orange-50/30 transition-all text-gray-700 cursor-pointer"
                    >
                      {o.id}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>

          <AnimatePresence mode="wait">
            {activeOrder ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
                key={activeOrder.id}
              >
                {/* Visual Status Header Block */}
                <div className="p-4 bg-orange-50/50 rounded-2xl border border-orange-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-black text-sm text-gray-900">{activeOrder.id}</span>
                      <span className="text-gray-300">•</span>
                      <span className="font-mono text-xs font-semibold text-[#FF6B00] bg-orange-100/50 px-2 py-0.5 rounded-full">
                        {activeOrder.trackingNumber}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      Destination: <strong className="font-semibold text-gray-800">{activeOrder.deliveryAddress}</strong>
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-[10px] uppercase font-mono text-gray-400 font-bold leading-none">Current Milestone</p>
                    <span className="inline-block mt-1 font-display font-black text-xs px-3 py-1 rounded-full bg-[#FF6B00] text-white shadow-sm shadow-[#FF6B00]/20">
                      {activeOrder.orderStatus}
                    </span>
                  </div>
                </div>

                {/* Progress Stepper Milestones */}
                {activeOrder.orderStatus === 'Cancelled' ? (
                  <div className="p-4 bg-red-50 text-red-800 rounded-2xl border border-red-100 flex items-center space-x-3 text-left">
                    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                    <div>
                      <h4 className="font-bold text-xs">This Order is Cancelled</h4>
                      <p className="text-[11px] text-red-700 mt-0.5 leading-normal">
                        This order has been officially cancelled. Please message SwiftCom support or contact us for billing queries.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 pt-2">
                    <h3 className="font-display font-extrabold text-xs text-gray-950 flex items-center space-x-1.5 text-left">
                      <ShieldCheck className="w-4 h-4 text-[#FF6B00]" />
                      <span>Delivery Milestones</span>
                    </h3>

                    {/* Milestone visualization */}
                    <div className="grid grid-cols-4 gap-1 relative">
                      {steps.map((st, idx) => {
                        const isDone = idx <= currentStepIndex;
                        const isCurrent = idx === currentStepIndex;
                        const StepIcon = st.icon;

                        return (
                          <div key={st.label} className="flex flex-col items-center text-center space-y-2 relative">
                            {/* Connect Line */}
                            {idx < 3 && (
                              <div className={`absolute top-4 left-[50%] right-[-50%] h-0.5 z-0 ${
                                idx < currentStepIndex ? 'bg-emerald-500' : 'bg-gray-200'
                              }`} />
                            )}

                            <div className={`w-8.5 h-8.5 rounded-full flex items-center justify-center border z-10 transition-all ${
                              isDone 
                                ? 'bg-emerald-50 text-emerald-600 border-emerald-200' 
                                : 'bg-white text-gray-300 border-gray-200'
                            } ${isCurrent ? 'ring-4 ring-[#FF6B00]/20 border-[#FF6B00] text-[#FF6B00] bg-orange-50' : ''}`}>
                              <StepIcon className="w-4 h-4" />
                            </div>

                            <div className="space-y-0.5">
                              <p className={`text-[10px] font-bold leading-tight ${isDone ? 'text-gray-900 font-extrabold' : 'text-gray-400'}`}>
                                {st.label}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Localized Timeline Event logs */}
                <div className="space-y-3 pt-2">
                  <h3 className="font-display font-extrabold text-xs text-gray-950 flex items-center space-x-1.5 text-left">
                    <Clock className="w-4 h-4 text-[#FF6B00]" />
                    <span>Accra Dispatch Activity Log</span>
                  </h3>

                  <div className="relative border-l-2 border-gray-100 pl-4 space-y-4 ml-2.5 text-left">
                    {trackingLogs.map((log, idx) => {
                      const isFirst = idx === 0;
                      return (
                        <div key={idx} className="relative">
                          {/* Dot milestone indicator */}
                          <div className={`absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full border-2 ${
                            isFirst ? 'bg-[#FF6B00] border-white ring-4 ring-[#FF6B00]/20' : 'bg-gray-300 border-white'
                          }`} />

                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <h4 className={`text-[11.5px] font-bold ${isFirst ? 'text-gray-900 font-extrabold' : 'text-gray-600'}`}>
                                {log.title}
                              </h4>
                              <span className="text-[9px] font-mono bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                                {log.location}
                              </span>
                            </div>
                            <p className="text-[10.5px] text-gray-500 leading-relaxed font-sans">{log.desc}</p>
                            <div className="flex items-center space-x-1.5 text-[9.5px] text-gray-400 font-mono">
                              <Calendar className="w-3 h-3 text-gray-300" />
                              <span>{log.date}</span>
                              <span>•</span>
                              <span>{log.time}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Detailed Purchase Breakdown Accordion Card */}
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-left space-y-3.5">
                  <div className="flex items-center justify-between border-b border-gray-150 pb-2">
                    <h4 className="font-display font-black text-xs text-gray-900">Items & Shipping Specs</h4>
                    <span className="font-mono text-[10px] text-gray-500 font-semibold">{activeOrder.items.length} unique items</span>
                  </div>

                  <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1">
                    {activeOrder.items.map((it, i) => (
                      <div key={i} className="flex justify-between items-center text-xs">
                        <span className="text-gray-700 font-medium">
                          {it.quantity}x <strong className="font-bold text-gray-900">{it.name}</strong> {it.variant && `(${it.variant})`}
                        </span>
                        <span className="font-mono text-gray-500 font-semibold">GHS {(it.price * it.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-gray-150 space-y-2">
                    <div className="flex justify-between text-[11px] text-gray-500">
                      <span>Accra Delivery Fee:</span>
                      <span className="font-mono font-bold">GHS {activeOrder.deliveryFee}</span>
                    </div>
                    {activeOrder.discountApplied > 0 && (
                      <div className="flex justify-between text-[11px] text-emerald-600 font-semibold">
                        <span>Discount Voucher Applied:</span>
                        <span className="font-mono">-GHS {activeOrder.discountApplied}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-xs text-gray-900 font-black pt-1">
                      <span>Total Paid/Pending:</span>
                      <span className="font-mono font-black text-gray-950 text-sm">GHS {activeOrder.totalAmount.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-150 grid grid-cols-2 gap-3 text-[10px]">
                    <div className="space-y-0.5">
                      <span className="text-gray-400 font-bold uppercase tracking-wider block">Customer Details</span>
                      <p className="font-semibold text-gray-800 flex items-center space-x-1">
                        <UserIcon className="w-3 h-3 text-gray-400" />
                        <span>{activeOrder.customerName}</span>
                      </p>
                      <p className="text-gray-500 flex items-center space-x-1">
                        <Phone className="w-3 h-3 text-gray-400" />
                        <span>{activeOrder.phoneNumber}</span>
                      </p>
                    </div>

                    <div className="space-y-0.5">
                      <span className="text-gray-400 font-bold uppercase tracking-wider block">Payment Verification</span>
                      <p className="font-semibold text-gray-800 flex items-center space-x-1">
                        <CreditCard className="w-3 h-3 text-gray-400" />
                        <span>{activeOrder.paymentMethod}</span>
                      </p>
                      <p className={`font-bold flex items-center space-x-1 ${
                        activeOrder.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-amber-600'
                      }`}>
                        <span>● {activeOrder.paymentStatus}</span>
                      </p>
                    </div>
                  </div>
                </div>

              </motion.div>
            ) : (
              <div className="py-8 text-center space-y-4">
                {hasSearched ? (
                  <div className="space-y-2">
                    <div className="p-3 bg-red-50 text-red-500 rounded-full w-12 h-12 mx-auto flex items-center justify-center">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                    <p className="text-xs text-red-600 font-bold max-w-sm mx-auto leading-relaxed">
                      {errorMsg}
                    </p>
                    <p className="text-[10px] text-gray-400 max-w-md mx-auto leading-relaxed">
                      Please make sure you entered the correct format. If you just checked out via MoMo, wait a few minutes for payment confirmation and tracking generation.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 py-4">
                    <Truck className="w-12 h-12 mx-auto text-gray-300 animate-bounce" />
                    <div>
                      <h4 className="font-display font-extrabold text-sm text-gray-900">Awaiting Track Inquiry</h4>
                      <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed font-sans mt-0.5">
                        Please input your unique billing ID or dispatch courier tracking number to fetch live statuses from our Accra system.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </AnimatePresence>

        </div>

      </div>
    </div>
  );
}
