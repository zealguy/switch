import React, { useState } from 'react';
import { 
  Send, 
  Users, 
  Mail, 
  Smartphone as PhoneIcon, 
  Play, 
  RefreshCw, 
  Check, 
  ShieldAlert, 
  BarChart3 
} from 'lucide-react';

export default function AdminMarketing() {
  const [channel, setChannel] = useState<'email' | 'sms' | 'push'>('email');
  const [audience, setAudience] = useState('loyal');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendingLogs, setSendingLogs] = useState<string[]>([]);

  const handleLaunchCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message) return;

    setIsSending(true);
    setSendingLogs(['Initiating communication protocols...', 'Verifying server gateway credentials...']);

    // Step-by-step terminal logging simulation
    setTimeout(() => {
      setSendingLogs(prev => [...prev, `Target cohort identified: [Audience: ${audience.toUpperCase()}]`]);
    }, 500);

    setTimeout(() => {
      setSendingLogs(prev => [...prev, `Mapping active phone numbers/emails from global database...`]);
    }, 1200);

    setTimeout(() => {
      const apiName = channel === 'sms' ? 'Hubtel SMS API v2' : channel === 'email' ? 'Brevo Transact SMTP' : 'SwiftCom Push Daemon';
      setSendingLogs(prev => [...prev, `Establishing secure tunnel with ${apiName} endpoint...`]);
    }, 2000);

    setTimeout(() => {
      const count = audience === 'loyal' ? '418' : audience === 'repairs' ? '128' : '840';
      setSendingLogs(prev => [...prev, `Successfully transmitted ${count} broadcasts to queue.`, '✅ Campaign deployed successfully with 100% gateway deliverability!']);
      setIsSending(false);
      setSubject('');
      setMessage('');
    }, 3200);
  };

  return (
    <div className="space-y-6" id="admin-marketing-module">
      
      {/* 1. TOP HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50 dark:bg-gray-900 px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-400">Marketing Campaign Command</h4>
          <p className="text-[10px] text-gray-500 mt-0.5">Broadcast targeted SMS updates, seasonal discount mailers, and loyalty reward perks</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs font-sans">
        
        {/* BUILDER PANEL (7 COLS) */}
        <div className="lg:col-span-7 bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-805 space-y-4 shadow-xs">
          <h5 className="font-extrabold uppercase font-display text-gray-950 dark:text-white text-xs flex items-center gap-1.5">
            <Mail className="w-4 h-4 text-[#FF6B00]" /> targeted audience Campaign Composer
          </h5>

          <form onSubmit={handleLaunchCampaign} className="space-y-4">
            
            {/* Communication Type */}
            <div className="space-y-1">
              <label className="font-bold text-gray-700 dark:text-gray-300">Campaign Medium Channel</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setChannel('email')}
                  className={`py-2.5 rounded-xl font-bold border transition-all cursor-pointer flex items-center justify-center space-x-1 ${
                    channel === 'email' ? 'bg-[#FF6B00] border-transparent text-white' : 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-600'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email Broadcast</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => setChannel('sms')}
                  className={`py-2.5 rounded-xl font-bold border transition-all cursor-pointer flex items-center justify-center space-x-1 ${
                    channel === 'sms' ? 'bg-[#FF6B00] border-transparent text-white' : 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-600'
                  }`}
                >
                  <PhoneIcon className="w-3.5 h-3.5" />
                  <span>Bulk SMS</span>
                </button>

                <button
                  type="button"
                  onClick={() => setChannel('push')}
                  className={`py-2.5 rounded-xl font-bold border transition-all cursor-pointer flex items-center justify-center space-x-1 ${
                    channel === 'push' ? 'bg-[#FF6B00] border-transparent text-white' : 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-600'
                  }`}
                >
                  <PhoneIcon className="w-3.5 h-3.5" />
                  <span>Push Notice</span>
                </button>
              </div>
            </div>

            {/* Target Cohort */}
            <div className="space-y-1">
              <label className="font-bold text-gray-700 dark:text-gray-300">Select Targeted Cohort Segment</label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
              >
                <option value="loyal">High Loyalty-Tier customers (GHS 5,000+ Spend) - [418 Contacts]</option>
                <option value="repairs">Customers with active diagnostic device repairs - [128 Contacts]</option>
                <option value="all">Full newsletter registry - [840 Contacts]</option>
              </select>
            </div>

            {/* Subject if email */}
            {channel === 'email' && (
              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-300">Email Subject Line</label>
                <input
                  type="text"
                  placeholder="e.g. Exclusive Weekend Sale - Save up to GHS 1,500"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
                />
              </div>
            )}

            {/* Message Body */}
            <div className="space-y-1">
              <label className="font-bold text-gray-700 dark:text-gray-300">Broadcast Message Template Body</label>
              <textarea
                placeholder="Compose your promotional message or service update here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={4}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 resize-none"
              ></textarea>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSending || !message}
              className={`w-full flex items-center justify-center space-x-1.5 font-bold py-3.5 rounded-xl transition-all shadow-md cursor-pointer ${
                isSending || !message ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-[#FF6B00] hover:bg-[#E05E00] text-white'
              }`}
            >
              {isSending ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Transmitting Broadcaster...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Deploy Marketing Campaign</span>
                </>
              )}
            </button>

          </form>
        </div>

        {/* MOCK TERMINAL LOG (5 COLS) */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-gray-400">Gateway Pipeline Log Console</span>
          
          <div className="bg-gray-950 text-emerald-400 p-4 rounded-3xl font-mono text-[10px] flex-1 min-h-[300px] border border-gray-850 shadow-2xl flex flex-col justify-between">
            
            <div className="space-y-1">
              <p className="text-gray-500">System initialization logs ready...</p>
              {sendingLogs.map((log, i) => (
                <p key={i} className={log.includes('✅') ? 'text-emerald-300 font-bold' : 'text-gray-300'}>
                  &gt; {log}
                </p>
              ))}
            </div>

            <div className="border-t border-gray-900 pt-2 text-gray-500 text-[9px] flex items-center justify-between">
              <span>Status: {isSending ? 'SENDING' : 'IDLE'}</span>
              <span>Endpoint: Secure-GHS-WIFI-3000</span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
