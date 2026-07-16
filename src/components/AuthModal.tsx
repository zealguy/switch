import React, { useState } from 'react';
import { X, Mail, Lock, User as UserIcon, Phone, MapPin, Gift, Key } from 'lucide-react';
import { User } from '../types';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../firebase';

interface AuthModalProps {
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export default function AuthModal({ onClose, onLoginSuccess }: AuthModalProps) {
  // Tab selector: Login vs Register
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  // Login inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register inputs
  const [name, setName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [referralCode, setReferralCode] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;
      
      const res = await fetch('/api/auth/firebase-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          name: firebaseUser.displayName
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        onLoginSuccess(data.user);
        onClose();
      } else {
        setErrorMsg(data.error || 'Failed to sync authentication profile with server');
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/popup-blocked') {
        setErrorMsg('Sign-in popup was blocked by your browser. Please allow popups or use the Sign In / Create Account forms.');
      } else if (err.code === 'auth/internal-error' || err.message?.includes('internal-error')) {
        setErrorMsg('Google Login is restricted inside the preview iframe by your browser. Please sign in or register below using any email - no passwords needed!');
      } else {
        setErrorMsg(err.message || 'Google sign-in failed. Try using the quick Sign In or Create Account forms.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        onLoginSuccess(data.user);
        onClose();
      } else {
        setErrorMsg(data.error || 'Invalid credentials');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !regEmail || !phone || !address) return;

    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email: regEmail,
          phoneNumber: phone,
          address,
          referralCodeUsed: referralCode.trim() || undefined
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        onLoginSuccess(data.user);
        alert(`Welcome to SwiftCom! You have been awarded 100 Welcome loyalty points! Refer your friends in Accra to earn more.`);
        onClose();
      } else {
        setErrorMsg(data.error || 'Failed to register account');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error during registration.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md p-6 sm:p-8 relative shadow-2xl border border-gray-100">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2.5 rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-500 hover:text-gray-900 transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Tab Selection */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => { setActiveTab('login'); setErrorMsg(''); }}
            className={`flex-1 text-center pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'login'
                ? 'border-[#FF6B00] text-[#FF6B00]'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            Sign In
          </button>
          
          <button
            onClick={() => { setActiveTab('register'); setErrorMsg(''); }}
            className={`flex-1 text-center pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'register'
                ? 'border-[#FF6B00] text-[#FF6B00]'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Google Sign In option */}
        <div className="mb-6">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-50 dark:hover:bg-gray-100 text-gray-700 text-xs font-bold py-3 px-4 rounded-xl border border-gray-200 shadow-sm transition-all cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.61c-.29 1.5-1.14 2.77-2.4 3.63v3.02h3.87c2.27-2.09 3.66-5.17 3.66-8.5z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.87-3.02c-1.08.72-2.45 1.16-4.06 1.16-3.13 0-5.78-2.11-6.73-4.96H1.4v3.12C3.38 21.82 7.42 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.27c-.24-.72-.38-1.5-.38-2.27s.14-1.55.38-2.27V6.61H1.4C.51 8.38 0 10.13 0 12s.51 3.62 1.4 5.39l3.87-3.12z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0 7.42 0 3.38 2.18 1.4 5.61l3.87 3.12c.95-2.85 3.6-4.98 6.73-4.98z"
              />
            </svg>
            <span>{isLoading ? 'Connecting...' : 'Continue with Google'}</span>
          </button>
          
          <div className="flex items-center my-4">
            <div className="flex-1 border-t border-gray-100"></div>
            <span className="px-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-white">or</span>
            <div className="flex-1 border-t border-gray-100"></div>
          </div>
        </div>

        {/* LOGIN VIEW */}
        {activeTab === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-3">
              
              {/* Email */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    placeholder="e.g. customer@swiftcom.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 pl-10 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/10"
                  />
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Password</label>
                  <button 
                    type="button" 
                    onClick={() => alert('Simply log in using any email. If the email already exists in the database, our system will log you in immediately.')}
                    className="text-[10px] text-[#FF6B00] hover:underline font-bold"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="Enter password (any password will work)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 pl-10 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/10"
                  />
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                </div>
              </div>

            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#FF6B00] hover:bg-[#E05E00] text-white text-xs font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-[#FF6B00]/20 cursor-pointer"
            >
              {isLoading ? 'Signing In...' : 'Verify & Enter Shop'}
            </button>

            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 text-[10px] text-gray-500 leading-normal space-y-1">
              <p className="font-bold text-gray-700">💡 Demo Credentials:</p>
              <p>• Admin: <span className="font-mono font-bold">kwanair@gmail.com</span></p>
              <p>• Customer: <span className="font-mono font-bold">customer@swiftcom.com</span></p>
            </div>
          </form>
        ) : (
          /* REGISTRATION VIEW */
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div className="space-y-2.5">
              
              {/* Full Name */}
              <div className="space-y-0.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. Kwabena Boateng"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 pl-9 rounded-xl border border-gray-200 text-xs focus:outline-none"
                  />
                  <UserIcon className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-400" />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-0.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    placeholder="e.g. kwabena@gmail.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 pl-9 rounded-xl border border-gray-200 text-xs focus:outline-none"
                  />
                  <Mail className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-400" />
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-0.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">MoMo Phone Number</label>
                <div className="relative">
                  <input
                    type="tel"
                    placeholder="e.g. +233 54 888 9999"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 pl-9 rounded-xl border border-gray-200 text-xs focus:outline-none"
                  />
                  <Phone className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-400" />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-0.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Accra Delivery Address</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. House No. 4, East Legon, Accra"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 pl-9 rounded-xl border border-gray-200 text-xs focus:outline-none"
                  />
                  <MapPin className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-400" />
                </div>
              </div>

              {/* Referral Code (Optional) */}
              <div className="space-y-0.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center justify-between">
                  <span>Referral Code (Optional)</span>
                  <span className="text-[#FF6B00] font-bold">Earn +50 Points!</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. KOFISWIFT"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value)}
                    className="w-full px-3.5 py-2 pl-9 rounded-xl border border-gray-200 text-xs focus:outline-none"
                  />
                  <Gift className="absolute left-3 top-2.5 w-3.5 h-3.5 text-[#FF6B00]" />
                </div>
              </div>

            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#FF6B00] hover:bg-[#E05E00] text-white text-xs font-bold py-3 rounded-xl transition-all shadow-lg"
            >
              {isLoading ? 'Creating Account...' : 'Sign Up & Claim Welcome Points'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
