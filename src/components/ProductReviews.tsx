import React, { useState, useMemo } from 'react';
import { Star, CheckCircle2, ShieldAlert, Lock, HelpCircle } from 'lucide-react';
import { Product, ProductReview, Order, User } from '../types';

interface ProductReviewsProps {
  product: Product;
  orders: Order[];
  currentUser: User | null;
  onReviewAdded: (updatedProduct: Product) => void;
}

export default function ProductReviews({
  product,
  orders,
  currentUser,
  onReviewAdded
}: ProductReviewsProps) {
  const [userName, setUserName] = useState(currentUser?.name || '');
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  
  // Verification states
  const [manualOrderId, setManualOrderId] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [verificationError, setVerificationError] = useState('');
  const [verificationSuccess, setVerificationSuccess] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Check if current user is verified automatically
  const autoVerified = useMemo(() => {
    if (!currentUser) return false;
    
    return orders.some(order => {
      // Match by customerId, or name, or phone
      const isUserOrder = 
        (order.customerId === currentUser.id) || 
        (currentUser.phoneNumber && order.phoneNumber.replace(/\s+/g, '') === currentUser.phoneNumber.replace(/\s+/g, '')) ||
        (order.customerName.toLowerCase() === currentUser.name.toLowerCase());

      if (!isUserOrder) return false;
      
      return order.items.some(item => item.productId === product.id);
    });
  }, [currentUser, orders, product.id]);

  // Combined verified state
  const isVerifiedToReview = autoVerified || !!verificationSuccess;

  // Star distribution calculator
  const ratingStats = useMemo(() => {
    const reviews = product.reviews || [];
    const count = reviews.length;
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    
    reviews.forEach(r => {
      const ratingKey = Math.round(r.rating) as 5|4|3|2|1;
      if (distribution[ratingKey] !== undefined) {
        distribution[ratingKey]++;
      }
    });

    return {
      count,
      distribution,
      average: count > 0 
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)) 
        : Number(product.rating || 0)
    };
  }, [product.reviews, product.rating]);

  // Handle manual order verification
  const handleManualVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setVerificationError('');
    setVerificationSuccess('');
    setIsVerifying(true);

    if (!manualOrderId.trim() && !manualPhone.trim()) {
      setVerificationError('Please enter an Order ID or Phone Number to verify.');
      setIsVerifying(false);
      return;
    }

    // Try finding a matching order
    const matchedOrder = orders.find(order => {
      const matchId = manualOrderId.trim() && order.id.toLowerCase() === manualOrderId.trim().toLowerCase();
      
      const cleanInputPhone = manualPhone.trim().replace(/[\s\-\(\)\+]/g, '');
      const cleanOrderPhone = order.phoneNumber.replace(/[\s\-\(\)\+]/g, '');
      const matchPhone = manualPhone.trim() && (
        cleanOrderPhone === cleanInputPhone || 
        cleanOrderPhone.endsWith(cleanInputPhone) || 
        cleanInputPhone.endsWith(cleanOrderPhone)
      );

      return (matchId || matchPhone) && order.items.some(item => item.productId === product.id);
    });

    if (matchedOrder) {
      setVerificationSuccess(`Purchase verified! Order #${matchedOrder.id} successfully matched.`);
      if (!userName) {
        setUserName(matchedOrder.customerName);
      }
    } else {
      setVerificationError('No matching purchase found for this product. Please check your details or contact support.');
    }
    setIsVerifying(false);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerifiedToReview) {
      setErrorMsg('Only verified purchasers can submit reviews for this product.');
      return;
    }
    if (!userName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!comment.trim()) {
      setErrorMsg('Please write a review comment.');
      return;
    }

    setIsSubmitLoading(true);
    setErrorMsg('');

    try {
      const response = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userName: userName.trim(),
          rating,
          comment: comment.trim()
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to submit review');
      }

      const data = await response.json();
      onReviewAdded(data.product);
      
      // Reset form
      setComment('');
      setRating(5);
    } catch (err: any) {
      console.error('Error submitting product review:', err);
      setErrorMsg(err.message || 'An error occurred while submitting your review.');
    } finally {
      setIsSubmitLoading(false);
    }
  };

  return (
    <div className="space-y-6" id="product-reviews-container">
      
      {/* 1. Header & Summary Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm items-center">
        
        {/* Average Rating Big Card */}
        <div className="sm:col-span-4 flex flex-col items-center justify-center text-center sm:border-r sm:border-gray-100 sm:pr-4 py-2">
          <p className="text-[11px] font-mono uppercase tracking-widest text-gray-400 font-bold">Average Rating</p>
          <p className="text-4xl sm:text-5xl font-mono font-black text-gray-950 mt-1">{ratingStats.average}</p>
          <div className="flex items-center space-x-0.5 mt-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 ${
                  star <= Math.round(ratingStats.average)
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-gray-200'
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-2 font-medium">
            Based on {ratingStats.count} verified {ratingStats.count === 1 ? 'review' : 'reviews'}
          </p>
        </div>

        {/* Breakdown Bars */}
        <div className="sm:col-span-8 space-y-1.5 pl-2">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = ratingStats.distribution[stars as 5|4|3|2|1] || 0;
            const percentage = ratingStats.count > 0 ? (count / ratingStats.count) * 100 : 0;
            return (
              <div key={stars} className="flex items-center text-xs text-gray-600">
                <span className="w-12 font-semibold flex items-center gap-1">
                  {stars} <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                </span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full mx-3 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="w-8 text-right font-mono text-gray-400">
                  {count}
                </span>
              </div>
            );
          })}
        </div>

      </div>

      {/* 2. Review Form and Verification Section */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-5">
        <h4 className="text-sm font-display font-black text-gray-950 tracking-tight flex items-center space-x-1.5">
          <CheckCircle2 className="w-4 h-4 text-[#FF6B00]" />
          <span>Write a Verified Customer Review</span>
        </h4>

        {/* Case A: Not Verified Yet */}
        {!isVerifiedToReview ? (
          <div className="space-y-4">
            
            <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl flex items-start space-x-3 text-xs text-orange-800 leading-relaxed">
              <Lock className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Verified Purchases Only</p>
                <p className="text-orange-700/90 mt-0.5">
                  To protect our Accra community from fake reviews, SwiftCom only accepts product reviews from verified buyers.
                </p>
                {currentUser ? (
                  <p className="font-semibold mt-2 text-[#FF6B00]">
                    We couldn't find this item in your logged-in account history ({currentUser.email}).
                  </p>
                ) : (
                  <p className="mt-1">
                    Log in with an account that purchased this item, or use the manual verification tool below.
                  </p>
                )}
              </div>
            </div>

            {/* Manual Verification Form */}
            <form onSubmit={handleManualVerify} className="p-4 bg-gray-50 border border-gray-100 rounded-xl space-y-3">
              <p className="text-xs font-bold text-gray-800 flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5 text-gray-400" />
                <span>Verify Your Purchase Manually</span>
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Order ID</label>
                  <input
                    type="text"
                    placeholder="e.g. ord-171982"
                    value={manualOrderId}
                    onChange={(e) => setManualOrderId(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#FF6B00] shadow-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Phone Number used for checkout</label>
                  <input
                    type="text"
                    placeholder="e.g. 0245116789"
                    value={manualPhone}
                    onChange={(e) => setManualPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#FF6B00] shadow-sm"
                  />
                </div>
              </div>

              {verificationError && (
                <p className="text-xs text-red-600 font-bold flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>{verificationError}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full sm:w-auto bg-gray-950 hover:bg-gray-800 text-white font-bold text-xs px-4 py-2 rounded-xl cursor-pointer shadow-sm transition-all flex items-center justify-center space-x-1.5"
              >
                {isVerifying ? (
                  <span>Verifying...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Verify Order</span>
                  </>
                )}
              </button>
            </form>

          </div>
        ) : (
          /* Case B: Verified -> Show Review Form */
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            
            <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center space-x-2 text-xs text-emerald-800 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {verificationSuccess || "✓ Purchase Verified from your Account history!"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Your Name</label>
                <input
                  type="text"
                  placeholder="Kofi Boateng"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#FF6B00] shadow-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Select Star Rating</label>
                <div className="flex items-center space-x-1 py-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoveredRating !== null ? hoveredRating : rating);
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoveredRating(star)}
                        onMouseLeave={() => setHoveredRating(null)}
                        className="p-0.5 cursor-pointer hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            active 
                              ? 'text-amber-400 fill-amber-400' 
                              : 'text-gray-200'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="text-xs font-mono font-bold text-gray-500 ml-2">
                    ({rating} Stars)
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Your Review Comment</label>
              <textarea
                placeholder="Share your honest feedback about specifications, quality, warranty and Accra shop performance..."
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#FF6B00] shadow-sm resize-none"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-red-600 font-bold flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{errorMsg}</span>
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitLoading}
                className="bg-gray-950 hover:bg-gray-800 disabled:bg-gray-400 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md cursor-pointer hover:shadow-lg transition-all"
              >
                {isSubmitLoading ? 'Posting Review...' : 'Submit Review'}
              </button>
            </div>

          </form>
        )}

      </div>

      {/* 3. Scrollable Reviews List */}
      <div className="space-y-3">
        <p className="text-xs font-mono uppercase tracking-widest text-gray-400 font-bold">Customer Feedbacks</p>
        
        <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
          {(!product.reviews || product.reviews.length === 0) ? (
            <div className="p-8 text-center bg-gray-50/50 rounded-2xl border border-gray-100 border-dashed">
              <p className="text-xs text-gray-400 italic">No reviews yet. Be the first verified customer to share feedback!</p>
            </div>
          ) : (
            product.reviews.map((rev) => (
              <div key={rev.id} className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-extrabold text-xs text-gray-950">{rev.userName}</span>
                    <span className="bg-emerald-100 text-emerald-700 text-[9px] font-black px-1.5 py-0.5 rounded-md flex items-center gap-0.5" title="Purchased & Verified">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      <span>Verified Buyer</span>
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-400 font-medium">{rev.date}</span>
                </div>
                
                <div className="flex items-center text-amber-400 text-[10px]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-3.5 h-3.5 ${
                        star <= rev.rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-gray-100'
                      }`}
                    />
                  ))}
                </div>
                
                <p className="text-xs text-gray-600 font-sans italic leading-relaxed">
                  "{rev.comment}"
                </p>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
