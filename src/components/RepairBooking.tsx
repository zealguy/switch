import React, { useState } from 'react';
import { 
  Wrench, 
  Search, 
  Calendar, 
  User as UserIcon, 
  Phone, 
  FileText, 
  CheckCircle, 
  Upload, 
  Sparkles, 
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { RepairBooking } from '../types';

interface RepairBookingProps {
  onAddBooking: (booking: Omit<RepairBooking, 'id' | 'status' | 'createdAt'>) => Promise<RepairBooking | null>;
  activeBookings: RepairBooking[];
}

export default function RepairBookingComponent({ onAddBooking, activeBookings }: RepairBookingProps) {
  
  // Tab control: Book a repair vs Track repair
  const [activeTab, setActiveTab] = useState<'book' | 'track'>('book');

  // Booking Form State
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [deviceType, setDeviceType] = useState<'Smartphone' | 'Laptop' | 'Tablet' | 'Other'>('Smartphone');
  const [brand, setBrand] = useState('Apple');
  const [problemDescription, setProblemDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<RepairBooking | null>(null);

  // Tracking State
  const [trackingId, setTrackingId] = useState('');
  const [trackedBooking, setTrackedBooking] = useState<RepairBooking | null>(null);
  const [trackingError, setTrackingError] = useState(false);

  // Handle Drag & Drop photo selection mockup
  const [isDragOver, setIsDragOver] = useState(false);
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  const handleDragLeave = () => {
    setIsDragOver(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    // Set a high-quality mockup device repair URL
    setPhotoUrl('https://images.unsplash.com/photo-1597872200969-2b65dffc0a3a?w=500&auto=format&fit=crop&q=80');
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !phoneNumber || !problemDescription || !preferredDate) return;

    setIsSubmitting(true);
    const newBooking = await onAddBooking({
      customerName,
      phoneNumber,
      deviceType,
      brand,
      problemDescription,
      preferredDate,
      photoUrl: photoUrl || 'https://images.unsplash.com/photo-1597872200969-2b65dffc0a3a?w=500&auto=format&fit=crop&q=80'
    });

    setIsSubmitting(false);
    if (newBooking) {
      setSubmitSuccess(newBooking);
      // Reset form
      setCustomerName('');
      setPhoneNumber('');
      setProblemDescription('');
      setPreferredDate('');
      setPhotoUrl('');
    }
  };

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingId) return;

    const found = activeBookings.find(b => b.id.toLowerCase() === trackingId.trim().toLowerCase());
    if (found) {
      setTrackedBooking(found);
      setTrackingError(false);
    } else {
      setTrackedBooking(null);
      setTrackingError(true);
    }
  };

  const ALL_STATUSES: RepairBooking['status'][] = [
    'Received',
    'Diagnosing',
    'Parts Ordered',
    'Repaired',
    'Ready',
    'Delivered'
  ];

  return (
    <div id="repairs-section" className="py-16 bg-gray-50 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Header Title */}
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-[#FF6B00] text-xs font-mono font-bold uppercase tracking-widest flex items-center justify-center space-x-1.5">
            <Wrench className="w-3.5 h-3.5" />
            <span>Certified Service Department</span>
          </span>
          <h2 className="text-3xl font-display font-extrabold text-gray-900 tracking-tight">Professional Phone & Laptop Repairs</h2>
          <p className="text-xs sm:text-sm text-gray-500 font-sans">
            Quick screen swaps, battery replacements, device unlocking and motherboard microsoldering in Accra. Walk-in or book online for priority service.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-gray-200 mb-8 max-w-md mx-auto">
          <button
            onClick={() => { setActiveTab('book'); setSubmitSuccess(null); }}
            className={`flex-1 text-center py-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'book'
                ? 'border-[#FF6B00] text-[#FF6B00]'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Book a Priority Repair
          </button>
          
          <button
            onClick={() => { setActiveTab('track'); setTrackedBooking(null); setTrackingError(false); }}
            className={`flex-1 text-center py-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'track'
                ? 'border-[#FF6B00] text-[#FF6B00]'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Track Repair Status
          </button>
        </div>

        {/* Dynamic Panel Content */}
        {activeTab === 'book' ? (
          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xl relative overflow-hidden">
            
            {submitSuccess ? (
              <div className="text-center py-8 space-y-5">
                <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-display font-extrabold text-xl text-gray-900">Repair Booked Successfully!</h3>
                  <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
                    Hi <span className="font-bold text-gray-800">{submitSuccess.customerName}</span>, your booking has been logged. Please keep your custom Tracking ID below to monitor updates:
                  </p>
                  <div className="bg-gray-100 border border-gray-200 px-5 py-3 rounded-2xl font-mono font-bold text-lg text-[#FF6B00] inline-block tracking-widest mt-2 select-all">
                    {submitSuccess.id}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 text-xs text-amber-800 max-w-sm mx-auto text-left space-y-1">
                  <p className="font-bold">What happens next?</p>
                  <p>1. Our chief technician will call you within 15 minutes to verify the issue.</p>
                  <p>2. Bring the device to our Circle branch or request an Accra parcel rider.</p>
                </div>
                <button
                  onClick={() => setSubmitSuccess(null)}
                  className="bg-[#FF6B00] hover:bg-[#E05E00] text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-md transition-colors"
                >
                  Book Another Device
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="space-y-4">
                  
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700 flex items-center space-x-1.5">
                      <UserIcon className="w-3.5 h-3.5 text-gray-400" />
                      <span>Full Name</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Kofi Mensah"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/10 focus:border-[#FF6B00]"
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700 flex items-center space-x-1.5">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      <span>Phone Number (WhatsApp Preferred)</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. +233 24 511 6789"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/10 focus:border-[#FF6B00]"
                    />
                  </div>

                  {/* Device selectors */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-700">Device Type</label>
                      <select
                        value={deviceType}
                        onChange={(e) => setDeviceType(e.target.value as any)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-bold focus:outline-none bg-white"
                      >
                        <option value="Smartphone">Smartphone</option>
                        <option value="Laptop">Laptop</option>
                        <option value="Tablet">Tablet</option>
                        <option value="Other">Other Gadget</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-700">Brand</label>
                      <select
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-bold focus:outline-none bg-white"
                      >
                        <option value="Apple">Apple</option>
                        <option value="Samsung">Samsung</option>
                        <option value="Xiaomi">Xiaomi</option>
                        <option value="Tecno">Tecno</option>
                        <option value="Infinix">Infinix</option>
                        <option value="Lenovo">Lenovo</option>
                        <option value="HP">HP</option>
                        <option value="Dell">Dell</option>
                        <option value="Other">Other Brand</option>
                      </select>
                    </div>
                  </div>

                  {/* Preferred Appointment Date */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700 flex items-center space-x-1.5">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      <span>Preferred Appointment Date</span>
                    </label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      required
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/10 focus:border-[#FF6B00]"
                    />
                  </div>

                </div>

                <div className="space-y-4 flex flex-col justify-between">
                  
                  {/* Problem Description */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700 flex items-center space-x-1.5">
                      <FileText className="w-3.5 h-3.5 text-gray-400" />
                      <span>Issue Description</span>
                    </label>
                    <textarea
                      placeholder="e.g. Broken screen after dropping, charging port works only sometimes, battery draining fast..."
                      rows={3}
                      value={problemDescription}
                      onChange={(e) => setProblemDescription(e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/10 focus:border-[#FF6B00] resize-none"
                    ></textarea>
                  </div>

                  {/* Drag & Drop Photo Area */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Upload Device Image (Optional)</label>
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                        isDragOver ? 'border-[#FF6B00] bg-orange-50/30' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {photoUrl ? (
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                          <span className="text-xs font-bold text-gray-700">Image Attached!</span>
                          <button onClick={() => setPhotoUrl('')} className="text-[10px] text-red-500 underline ml-2">Remove</button>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <Upload className="w-6 h-6 text-gray-400 mx-auto" />
                          <p className="text-[11px] text-gray-500"><span className="font-bold text-[#FF6B00]">Drag & drop</span> files or click to upload</p>
                          <p className="text-[9px] text-gray-400">Supports JPG, PNG (Max 5MB)</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Submit priority button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold text-sm py-3.5 rounded-xl transition-all shadow-lg shadow-[#FF6B00]/25 cursor-pointer flex items-center justify-center space-x-2 mt-4"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>{isSubmitting ? 'Submitting booking...' : 'Confirm Priority Booking'}</span>
                  </button>

                </div>

              </form>
            )}

          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xl space-y-6">
            
            {/* Enter tracking form */}
            <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row items-stretch gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Enter your Repair Tracking ID (e.g. rep-171991200000)"
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value)}
                  required
                  className="w-full px-4 py-3 pl-10 rounded-xl border border-gray-200 text-sm focus:outline-none"
                />
                <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
              </div>
              <button
                type="submit"
                className="bg-gray-950 hover:bg-gray-800 text-white font-bold text-xs px-8 py-3 sm:py-0 rounded-xl cursor-pointer"
              >
                Query Database
              </button>
            </form>

            {/* Tracking Result View */}
            {trackedBooking ? (
              <div className="border border-gray-100 rounded-2xl p-5 space-y-6 bg-gray-50/50">
                
                {/* Meta details */}
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-gray-100 pb-4">
                  <div>
                    <h4 className="text-sm font-extrabold text-gray-900 font-display">Track ID: <span className="font-mono text-[#FF6B00]">{trackedBooking.id}</span></h4>
                    <p className="text-[10px] text-gray-400 font-mono">Date Booked: {trackedBooking.createdAt}</p>
                  </div>
                  <div className="flex items-center space-x-1.5 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
                    <span className="w-2.5 h-2.5 bg-[#FF6B00] rounded-full animate-ping"></span>
                    <span className="text-xs font-bold text-gray-800">Status: {trackedBooking.status}</span>
                  </div>
                </div>

                {/* Vertical Interactive Timeline */}
                <div className="space-y-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest font-mono">Repair Progress Status</p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                    {ALL_STATUSES.map((status, idx) => {
                      const currentIndex = ALL_STATUSES.indexOf(trackedBooking.status);
                      const isCompleted = idx <= currentIndex;
                      const isActive = status === trackedBooking.status;

                      return (
                        <div 
                          key={status}
                          className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center space-y-1 relative ${
                            isActive
                              ? 'border-[#FF6B00] bg-[#FF6B00]/5 text-[#FF6B00]'
                              : isCompleted
                              ? 'border-green-200 bg-green-50/50 text-green-600'
                              : 'border-gray-200 bg-white text-gray-400'
                          }`}
                        >
                          <span className="font-mono font-bold text-xs">0{idx + 1}</span>
                          <span className="text-[10px] font-bold tracking-tight">{status}</span>
                          {isCompleted && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 text-white rounded-full flex items-center justify-center text-[8px] font-bold">✓</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Additional Technician Remarks */}
                {trackedBooking.notes && (
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-800 space-y-1">
                    <p className="font-bold">Lead Engineer's Notes:</p>
                    <p className="italic">"{trackedBooking.notes}"</p>
                  </div>
                )}

              </div>
            ) : trackingError ? (
              <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-xs text-red-800 flex items-start space-x-2">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <div>
                  <p className="font-bold">Tracking ID Not Found</p>
                  <p className="mt-0.5">We could not locate this repair order in our Accra repository. Please check for spelling mistakes, or book a new repair priority slot.</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400 space-y-2">
                <FileText className="w-10 h-10 mx-auto text-gray-300" />
                <p className="text-xs">Provide your custom booking receipt tracking ID above to check diagnostics, parts arrivals, or checkout ready flags.</p>
              </div>
            )}

          </div>
        )}

        {/* General Warranties bottom row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-10 text-center">
          <div className="space-y-1">
            <ShieldCheck className="w-6 h-6 text-[#FF6B00] mx-auto" />
            <p className="text-xs font-bold text-gray-800">Original Spare Parts</p>
            <p className="text-[10px] text-gray-400">Imported directly from manufacturing channels</p>
          </div>
          <div className="space-y-1">
            <Wrench className="w-6 h-6 text-blue-500 mx-auto" />
            <p className="text-xs font-bold text-gray-800">Certified Techs</p>
            <p className="text-[10px] text-gray-400">Experienced in micro-soldering and logic boards</p>
          </div>
          <div className="space-y-1">
            <Calendar className="w-6 h-6 text-green-500 mx-auto" />
            <p className="text-xs font-bold text-gray-800">No-Fix No-Fee Policy</p>
            <p className="text-[10px] text-gray-400">100% free inspection if device is unrepairable</p>
          </div>
        </div>

      </div>
    </div>
  );
}
