import React, { useState } from 'react';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Ticket, 
  Truck, 
  CreditCard, 
  Phone, 
  CheckCircle,
  AlertCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import { CartItem, Product, Coupon, Order, User } from '../types';

interface CheckoutModalProps {
  cart: CartItem[];
  user: User | null;
  onClose: () => void;
  onUpdateQuantity: (productId: string, quantity: number, selectedVariant?: Record<string, string>) => void;
  onRemoveItem: (productId: string, selectedVariant?: Record<string, string>) => void;
  onCheckoutSubmit: (orderData: Omit<Order, 'id' | 'orderStatus' | 'createdAt' | 'trackingNumber' | 'paymentStatus'>) => Promise<Order | null>;
  coupons: Coupon[];
  deliveryFeeAccra: number;
  deliveryFeeOther: number;
  onTrackOrder?: (orderId: string) => void;
}

export default function CheckoutModal({
  cart,
  user,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckoutSubmit,
  coupons,
  deliveryFeeAccra,
  deliveryFeeOther,
  onTrackOrder
}: CheckoutModalProps) {
  
  // Checkout Steps: 'cart' | 'details' | 'paystack' | 'receipt'
  const [step, setStep] = useState<'cart' | 'details' | 'paystack' | 'receipt'>('cart');

  // Delivery & Billing details State
  const [customerName, setCustomerName] = useState(user ? user.name : '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [deliveryRegion, setDeliveryRegion] = useState<'Accra' | 'Outside'>('Accra');
  const [paymentMethod, setPaymentMethod] = useState<'MTN MoMo' | 'Telecel Cash' | 'AirtelTigo Money' | 'Card'>('MTN MoMo');

  // Coupon Discount state
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [activeCoupon, setActiveCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState(false);

  // MoMo Pin Simulation state
  const [momoNumber, setMomoNumber] = useState(user?.phoneNumber || '');
  const [momoPin, setMomoPin] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Receipt State
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  // Totals calculations
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  
  const discountValue = activeCoupon
    ? activeCoupon.discountType === 'percentage'
      ? Math.round((cartSubtotal * activeCoupon.value) / 100)
      : activeCoupon.value
    : 0;

  const currentDeliveryFee = deliveryRegion === 'Accra' ? deliveryFeeAccra : deliveryFeeOther;
  const grandTotal = Math.max(0, cartSubtotal - discountValue + currentDeliveryFee);

  const handleApplyCoupon = () => {
    setCouponError(false);
    const found = coupons.find(c => c.code.toUpperCase() === couponCodeInput.trim().toUpperCase());
    
    if (found) {
      if (found.minSpend && cartSubtotal < found.minSpend) {
        alert(`Minimum purchase requirement for coupon ${found.code} is GHS ${found.minSpend}.`);
        return;
      }
      setActiveCoupon(found);
      setCouponCodeInput('');
    } else {
      setActiveCoupon(null);
      setCouponError(true);
    }
  };

  const handleNextToDetails = () => {
    if (cart.length === 0) return;
    setStep('details');
  };

  const handleNextToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !phoneNumber || !deliveryAddress) return;
    setStep('paystack');
  };

  const handleConfirmPaystackPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessingPayment(true);

    // Simulate Paystack 1.5s delay
    setTimeout(async () => {
      const orderItems = cart.map(item => ({
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        variant: item.selectedVariant ? JSON.stringify(item.selectedVariant) : undefined
      }));

      const finalOrder = await onCheckoutSubmit({
        customerId: user?.id,
        customerName,
        phoneNumber,
        deliveryAddress: `${deliveryAddress} (${deliveryRegion} Region)`,
        items: orderItems,
        totalAmount: grandTotal,
        discountApplied: discountValue,
        deliveryFee: currentDeliveryFee,
        paymentMethod: paymentMethod as any
      });

      setIsProcessingPayment(false);
      if (finalOrder) {
        setReceiptOrder(finalOrder);
        setStep('receipt');
      } else {
        alert('Failed to process order checkout. Please try again.');
        setStep('details');
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative border border-gray-100 flex flex-col">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2.5 rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-500 hover:text-gray-900"
        >
          <X className="w-4 h-4" />
        </button>

        {/* STEP 1: SHOPPING CART DRAWER VIEW */}
        {step === 'cart' && (
          <div className="p-6 sm:p-8 space-y-6">
            
            <div className="flex items-center space-x-2 border-b border-gray-100 pb-4">
              <ShoppingBag className="w-5.5 h-5.5 text-[#FF6B00]" />
              <h3 className="font-display font-extrabold text-lg text-gray-950">Your Shopping Cart</h3>
            </div>

            {cart.length === 0 ? (
              <div className="text-center py-12 text-gray-400 space-y-3">
                <ShoppingBag className="w-12 h-12 mx-auto text-gray-200" />
                <p className="text-xs">Your shopping cart is currently empty. Explore the catalog and add premium tech items.</p>
                <button onClick={onClose} className="bg-[#FF6B00] text-white font-bold text-xs px-6 py-2 rounded-xl">Continue Shopping</button>
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* Cart Items List */}
                <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
                  {cart.map((item, idx) => (
                    <div 
                      key={`${item.product.id}-${idx}`} 
                      className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl border border-gray-100 text-xs"
                    >
                      <div className="flex items-center space-x-3 w-1/2">
                        <img src={item.product.images[0]} alt="" className="w-10 h-10 object-contain" />
                        <div>
                          <h4 className="font-bold text-gray-950 line-clamp-1">{item.product.name}</h4>
                          <p className="text-[10px] text-gray-400 font-mono">GHS {item.product.price.toLocaleString()}</p>
                          {item.selectedVariant && (
                            <p className="text-[9px] text-orange-600 font-bold mt-0.5">
                              {Object.entries(item.selectedVariant).map(([k,v]) => `${k}: ${v}`).join(' | ')}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1, item.selectedVariant)}
                          className="p-1 rounded-md bg-white border border-gray-200 text-gray-600 hover:bg-gray-100"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-bold font-mono text-gray-900 w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1, item.selectedVariant)}
                          className="p-1 rounded-md bg-white border border-gray-200 text-gray-600 hover:bg-gray-100"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Line Price & Remove */}
                      <div className="flex items-center space-x-4">
                        <span className="font-mono font-bold text-gray-900 w-20 text-right">
                          GHS {(item.product.price * item.quantity).toLocaleString()}
                        </span>
                        <button
                          onClick={() => onRemoveItem(item.product.id, item.selectedVariant)}
                          className="text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  ))}
                </div>

                {/* Coupon Input */}
                <div className="flex items-center space-x-2 pt-3 border-t border-gray-100">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Enter promo coupon (e.g. SWIFTWELCOME)"
                      value={couponCodeInput}
                      onChange={(e) => setCouponCodeInput(e.target.value)}
                      className="w-full px-4 py-2.5 pl-10 rounded-xl border border-gray-200 text-xs focus:outline-none"
                    />
                    <Ticket className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                  </div>
                  <button
                    onClick={handleApplyCoupon}
                    className="bg-gray-950 hover:bg-gray-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer"
                  >
                    Apply Promo
                  </button>
                </div>
                
                {couponError && (
                  <p className="text-[10px] text-red-500 font-bold">Invalid coupon code. Try 'SWIFTWELCOME' for 10% off!</p>
                )}
                {activeCoupon && (
                  <p className="text-[10px] text-green-600 font-bold flex items-center space-x-1">
                    <span>✓ Coupon Applied: {activeCoupon.code} (-{activeCoupon.discountType === 'percentage' ? `${activeCoupon.value}%` : `GHS ${activeCoupon.value}`})</span>
                  </p>
                )}

                {/* Summary totals row */}
                <div className="p-4 bg-gray-50 rounded-2xl space-y-2 text-xs border border-gray-100">
                  <div className="flex justify-between text-gray-500">
                    <span>Items Subtotal</span>
                    <span className="font-mono font-semibold">GHS {cartSubtotal.toLocaleString()}</span>
                  </div>
                  {discountValue > 0 && (
                    <div className="flex justify-between text-green-600 font-semibold">
                      <span>Promo Coupon Discount</span>
                      <span className="font-mono">- GHS {discountValue.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-500">
                    <span>Estimated Shipping ({deliveryRegion} Region)</span>
                    <span className="font-mono font-semibold">GHS {currentDeliveryFee}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-gray-900 pt-2 border-t border-gray-200/50">
                    <span>Estimated Total</span>
                    <span className="font-mono text-[#FF6B00]">GHS {grandTotal.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  onClick={handleNextToDetails}
                  className="w-full bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold text-sm py-3.5 rounded-xl transition-all shadow-lg shadow-[#FF6B00]/25 text-center block cursor-pointer"
                >
                  Proceed to Checkout Details
                </button>

              </div>
            )}

          </div>
        )}

        {/* STEP 2: SHIPPING DETAILS & REGIONS */}
        {step === 'details' && (
          <form onSubmit={handleNextToPayment} className="p-6 sm:p-8 space-y-6">
            
            <div className="flex items-center space-x-2 border-b border-gray-100 pb-4">
              <Truck className="w-5.5 h-5.5 text-[#FF6B00]" />
              <h3 className="font-display font-extrabold text-lg text-gray-950 font-semibold">MoMo Shipping & Delivery Details</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div className="space-y-4">
                {/* Full name */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700">Full Name</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    placeholder="Kwame Nkrumah"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/10"
                  />
                </div>

                {/* Delivery Region Selection */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700">Delivery Region</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryRegion('Accra')}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        deliveryRegion === 'Accra'
                          ? 'border-[#FF6B00] bg-[#FF6B00]/5 text-[#FF6B00]'
                          : 'border-gray-200 bg-white text-gray-600'
                      }`}
                    >
                      Within Accra (GHS 30)
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryRegion('Outside')}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        deliveryRegion === 'Outside'
                          ? 'border-[#FF6B00] bg-[#FF6B00]/5 text-[#FF6B00]'
                          : 'border-gray-200 bg-white text-gray-600'
                      }`}
                    >
                      Nationwide (GHS 80)
                    </button>
                  </div>
                </div>

                {/* Shipping Location Address */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700">Physical Delivery Address</label>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    required
                    placeholder="e.g. House No. 12, East Legon, Accra"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/10"
                  />
                </div>
              </div>

              <div className="space-y-4">
                {/* Phone details */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700">MoMo / Billing Phone</label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                    placeholder="e.g. +233 24 511 6789"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/10"
                  />
                </div>

                {/* MoMo Provider Selection */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700">MoMo Network Provider / Card</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['MTN MoMo', 'Telecel Cash', 'AirtelTigo Money', 'Card'].map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method as any)}
                        className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          paymentMethod === method
                            ? 'border-[#FF6B00] bg-[#FF6B00]/5 text-[#FF6B00]'
                            : 'border-gray-200 bg-white text-gray-600'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

            </div>

            {/* Total invoice review */}
            <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-between text-xs font-bold">
              <span className="text-gray-500">Total Invoice Billing (GHS)</span>
              <span className="text-lg font-mono text-[#FF6B00]">GHS {grandTotal.toLocaleString()}</span>
            </div>

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="w-1/3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs py-3.5 rounded-xl cursor-pointer"
              >
                Go Back
              </button>
              <button
                type="submit"
                className="flex-1 bg-gray-950 hover:bg-gray-900 text-white font-bold text-xs py-3.5 rounded-xl shadow-lg cursor-pointer"
              >
                Confirm Billing details & Pay
              </button>
            </div>

          </form>
        )}

        {/* STEP 3: PAYSTACK GATEWAY SIMULATOR */}
        {step === 'paystack' && (
          <div className="p-6 sm:p-8 space-y-6">
            
            <div className="flex items-center space-x-2 border-b border-gray-100 pb-4">
              <CreditCard className="w-5.5 h-5.5 text-emerald-500" />
              <h3 className="font-display font-extrabold text-lg text-gray-950 flex items-center space-x-1.5">
                <span>Secure Paystack Merchant Gateway</span>
                <span className="text-emerald-500 text-[10px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-widest font-mono">Live Demo</span>
              </h3>
            </div>

            {/* Simulated overlay */}
            <form onSubmit={handleConfirmPaystackPayment} className="max-w-md mx-auto bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 shadow-2xl space-y-5">
              
              <div className="text-center space-y-1 pb-2 border-b border-slate-800">
                <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-widest">SwiftCom Electronics Merchant</span>
                <h4 className="text-xs text-gray-400">Accra, GH</h4>
                <p className="text-xl font-mono font-extrabold text-white">GHS {grandTotal.toLocaleString()}</p>
              </div>

              {paymentMethod.includes('MoMo') ? (
                /* MoMo Interface Simulation */
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">MoMo Wallet Number</label>
                    <input
                      type="tel"
                      value={momoNumber}
                      onChange={(e) => setMomoNumber(e.target.value)}
                      required
                      placeholder="e.g. 0245116789"
                      className="w-full bg-slate-950 border border-slate-800 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00] text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">MoMo 4-Digit Wallet PIN</label>
                    <input
                      type="password"
                      maxLength={4}
                      value={momoPin}
                      onChange={(e) => setMomoPin(e.target.value)}
                      required
                      placeholder="****"
                      className="w-full bg-slate-950 border border-slate-800 px-4 py-2.5 rounded-xl text-center font-mono text-lg font-bold tracking-widest focus:outline-none focus:border-[#FF6B00] text-white"
                    />
                  </div>
                </div>
              ) : (
                /* Card Interface Simulation */
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Credit Card Number</label>
                    <input
                      type="text"
                      placeholder="4000 1234 5678 9010"
                      required
                      className="w-full bg-slate-950 border border-slate-800 px-4 py-2.5 rounded-xl text-sm focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Expiry Date</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        required
                        className="w-full bg-slate-950 border border-slate-800 px-4 py-2.5 rounded-xl text-sm focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">CVV Code</label>
                      <input
                        type="password"
                        placeholder="123"
                        maxLength={3}
                        required
                        className="w-full bg-slate-950 border border-slate-800 px-4 py-2.5 rounded-xl text-sm focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="p-3 bg-slate-950/50 border border-slate-800 rounded-xl text-[9px] text-gray-400 leading-normal flex items-start space-x-1.5">
                <AlertCircle className="w-4 h-4 text-[#FF6B00] flex-shrink-0" />
                <p>This is a live-simulation sandbox connected to our Express payment routing API. Entering dummy credentials is completely safe and triggers instant order delivery processing.</p>
              </div>

              <button
                type="submit"
                disabled={isProcessingPayment}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-lg shadow-emerald-600/20 cursor-pointer flex items-center justify-center space-x-1"
              >
                {isProcessingPayment ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" />
                    <span>Processing Secure Gateway wire...</span>
                  </>
                ) : (
                  <span>Authorize & Pay GHS {grandTotal.toLocaleString()}</span>
                )}
              </button>

            </form>

            <button
              onClick={() => setStep('details')}
              disabled={isProcessingPayment}
              className="text-xs text-gray-500 hover:text-gray-900 block text-center font-bold"
            >
              Cancel Payment & Return
            </button>

          </div>
        )}

        {/* STEP 4: RECEIPT OUTCOME */}
        {step === 'receipt' && receiptOrder && (
          <div className="p-6 sm:p-8 space-y-6 text-center">
            
            <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto shadow-md">
              <CheckCircle className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="text-emerald-500 text-xs font-mono font-bold uppercase tracking-widest flex items-center justify-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 animate-bounce" />
                <span>Payment Accepted via MoMo Gateway</span>
              </span>
              <h3 className="font-display font-extrabold text-xl text-gray-950">Purchase Receipt Generated</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                Thank you, <span className="font-bold text-gray-800">{receiptOrder.customerName}</span>! Your invoice order has been dispatched. Our delivery riders are mobilizing.
              </p>
            </div>

            {/* Receipt Summary panel */}
            <div className="border border-gray-100 rounded-2xl p-5 text-left text-xs bg-gray-50/50 space-y-4">
              <div className="flex justify-between font-mono font-bold text-gray-800 border-b border-gray-100 pb-3">
                <span>Invoice ID: {receiptOrder.id}</span>
                <span className="text-[#FF6B00]">Paid</span>
              </div>

              {/* Items listing */}
              <div className="space-y-2">
                {receiptOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span className="text-gray-600">{item.name} <span className="font-bold text-gray-900">x{item.quantity}</span></span>
                    <span className="font-mono text-gray-900 font-semibold">GHS {(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-3 space-y-1.5">
                <div className="flex justify-between text-gray-500">
                  <span>Shipping Region Cost</span>
                  <span className="font-mono">GHS {receiptOrder.deliveryFee}</span>
                </div>
                {receiptOrder.discountApplied > 0 && (
                  <div className="flex justify-between text-green-600 font-bold">
                    <span>Coupon Discount</span>
                    <span className="font-mono">- GHS {receiptOrder.discountApplied.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-gray-950 pt-2 border-t border-gray-200 text-sm">
                  <span>Total Amount Paid</span>
                  <span className="font-mono text-[#FF6B00]">GHS {receiptOrder.totalAmount.toLocaleString()}</span>
                </div>
              </div>

              {/* Dispatch shipping logs */}
              <div className="p-3 rounded-xl bg-orange-50 border border-orange-100 text-[10px] text-orange-800 space-y-1 leading-normal font-sans">
                <p className="font-bold">Rider Dispatch Shipping Coordinates:</p>
                <p>• Shipping Destination: <span className="font-bold">{receiptOrder.deliveryAddress}</span></p>
                <p>• Dispatch tracking code: <span className="font-mono font-bold">{receiptOrder.trackingNumber}</span> (SMS dispatched to phone)</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-3">
              {onTrackOrder && (
                <button
                  type="button"
                  onClick={() => {
                    onTrackOrder(receiptOrder.id);
                    onClose();
                  }}
                  className="w-full sm:w-auto bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold text-xs px-6 py-3.5 rounded-xl cursor-pointer shadow-lg flex items-center justify-center space-x-1.5 transition-all"
                >
                  <Truck className="w-4 h-4" />
                  <span>Track Live Shipping</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => { onClose(); window.location.reload(); }}
                className="w-full sm:w-auto bg-gray-950 hover:bg-gray-800 text-white font-bold text-xs px-6 py-3.5 rounded-xl cursor-pointer shadow-lg transition-all"
              >
                Continue Shopping
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
