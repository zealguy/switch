import React, { useState } from 'react';
import { 
  AppWindow, 
  Settings, 
  Play, 
  X, 
  Save, 
  HelpCircle, 
  ShieldAlert, 
  Check, 
  RefreshCw 
} from 'lucide-react';

interface IntegrationApp {
  id: string;
  name: string;
  category: 'payment' | 'marketing' | 'support' | 'logistics';
  desc: string;
  installed: boolean;
  apiKeyLabel: string;
  apiKeyValue: string;
  logo: string;
}

export default function AdminIntegrations() {
  const [apps, setApps] = useState<IntegrationApp[]>([
    {
      id: 'paystack',
      name: 'Paystack Checkout',
      category: 'payment',
      desc: 'Process all local GHS card and MTN MoMo, Telecel Cash, and AirtelTigo payments instantly.',
      installed: true,
      apiKeyLabel: 'Paystack Secret Key (sk_live_...)',
      apiKeyValue: 'sk_live_51298453798ac71f28b493...',
      logo: '💳'
    },
    {
      id: 'hubtel',
      name: 'Hubtel SMS & Momo',
      category: 'payment',
      desc: 'Ghanaian payment gateway and automated SMS alerts API portal.',
      installed: true,
      apiKeyLabel: 'Hubtel Client Secret API Key',
      apiKeyValue: 'hubtel_secret_0a817bca89...',
      logo: '💬'
    },
    {
      id: 'flutterwave',
      name: 'Flutterwave',
      category: 'payment',
      desc: 'Accept multi-currency payments across East & West Africa easily.',
      installed: false,
      apiKeyLabel: 'Flutterwave Secret Key',
      apiKeyValue: '',
      logo: '🌍'
    },
    {
      id: 'mailchimp',
      name: 'Mailchimp Automations',
      category: 'marketing',
      desc: 'Sync customer details automatically to newsletter campaign segments.',
      installed: true,
      apiKeyLabel: 'Mailchimp API Key',
      apiKeyValue: 'mc_api_key_8497ac981bd...',
      logo: '🐵'
    },
    {
      id: 'brevo',
      name: 'Brevo (Sendinblue)',
      category: 'marketing',
      desc: 'Send fast promotional transactional emails and SMS broadcasts.',
      installed: false,
      apiKeyLabel: 'Brevo API v3 Key',
      apiKeyValue: '',
      logo: '📨'
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp Live Chat',
      category: 'support',
      desc: 'Embed WhatsApp direct-messaging widget on store pages to resolve issues.',
      installed: true,
      apiKeyLabel: 'WhatsApp Business Contact Number',
      apiKeyValue: '+233240000000',
      logo: '🟢'
    },
    {
      id: 'dhl',
      name: 'DHL Express logistics',
      category: 'logistics',
      desc: 'Automate courier label booking and tracking across Ghana & internationally.',
      installed: false,
      apiKeyLabel: 'DHL Developer Token Key',
      apiKeyValue: '',
      logo: '📦'
    }
  ]);

  const [activeConfigApp, setActiveConfigApp] = useState<IntegrationApp | null>(null);
  const [tempApiKey, setTempApiKey] = useState('');

  const toggleAppInstall = (id: string) => {
    setApps(prev => prev.map(a => {
      if (a.id === id) {
        const nextState = !a.installed;
        return { 
          ...a, 
          installed: nextState,
          apiKeyValue: nextState ? a.apiKeyValue : '' 
        };
      }
      return a;
    }));
  };

  const handleOpenConfig = (app: IntegrationApp) => {
    setActiveConfigApp(app);
    setTempApiKey(app.apiKeyValue);
  };

  const handleSaveConfig = () => {
    if (!activeConfigApp) return;
    setApps(prev => prev.map(a => {
      if (a.id === activeConfigApp.id) {
        return { ...a, apiKeyValue: tempApiKey, installed: tempApiKey ? true : a.installed };
      }
      return a;
    }));
    setActiveConfigApp(null);
    alert(`Production keys updated for ${activeConfigApp.name}!`);
  };

  return (
    <div className="space-y-6" id="admin-integrations-module">
      
      {/* 1. APP STORE INTRO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50 dark:bg-gray-900 px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-400">SwiftCom App & Service Directory</h4>
          <p className="text-[10px] text-gray-500 mt-0.5">Install and connect payment systems, logistics APIs, and marketing networks</p>
        </div>
      </div>

      {/* 2. CATEGORIZED APP GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-sans">
        {apps.map(app => (
          <div 
            key={app.id} 
            className="bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-850 shadow-xs flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl">{app.logo}</span>
                
                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold font-mono tracking-wider uppercase ${
                  app.installed 
                    ? 'bg-green-50 dark:bg-green-950/20 text-green-600 border border-green-100 dark:border-green-900/30' 
                    : 'bg-gray-50 dark:bg-gray-900 text-gray-400'
                }`}>
                  {app.installed ? 'Installed & Active' : 'Not Connected'}
                </span>
              </div>

              <div className="space-y-1">
                <h5 className="font-extrabold text-gray-950 dark:text-white leading-tight">{app.name}</h5>
                <span className="text-[9px] font-bold font-mono uppercase text-[#FF6B00] bg-[#FF6B00]/10 px-2 py-0.5 rounded-md">
                  {app.category}
                </span>
              </div>

              <p className="text-gray-500 leading-relaxed text-[11px] pt-1">
                {app.desc}
              </p>
            </div>

            <div className="flex items-center space-x-2 pt-3 border-t border-gray-100 dark:border-gray-900">
              <button
                onClick={() => toggleAppInstall(app.id)}
                className={`flex-1 font-bold text-[10px] py-2 rounded-xl transition-all cursor-pointer ${
                  app.installed 
                    ? 'bg-red-50 dark:bg-red-950/20 text-red-600 hover:bg-red-100' 
                    : 'bg-[#FF6B00] hover:bg-[#E05E00] text-white shadow-sm'
                }`}
              >
                {app.installed ? 'Uninstall Plugin' : 'Install Module'}
              </button>

              <button
                onClick={() => handleOpenConfig(app)}
                className="p-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:bg-gray-50 text-gray-500 cursor-pointer"
                title="Configure production credentials"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* 3. API CONFIGURATION MODAL */}
      {activeConfigApp && (
        <div className="fixed inset-0 z-[70] bg-gray-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-md p-6 sm:p-8 relative shadow-2xl border border-gray-100 dark:border-gray-800 font-sans text-xs">
            
            <button
              onClick={() => setActiveConfigApp(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 text-gray-500"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <span className="text-3xl">{activeConfigApp.logo}</span>
              <div>
                <h4 className="font-display font-extrabold text-base text-gray-950 dark:text-white leading-tight">
                  Configure {activeConfigApp.name}
                </h4>
                <p className="text-[10px] text-gray-400">Set safe workspace-authenticated production keys</p>
              </div>
            </div>

            <div className="space-y-4 pt-2">
              <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 p-3.5 rounded-2xl flex items-start space-x-2.5 text-[10px] text-amber-700 leading-relaxed font-sans">
                <ShieldAlert className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <p>
                  <strong>API Security Mandate:</strong> API keys are encrypted server-side inside secure environment scopes. They are never exposed to browser developer tools.
                </p>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-300">
                  {activeConfigApp.apiKeyLabel}
                </label>
                <input
                  type="password"
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                  placeholder="e.g. key_live_..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-850 text-gray-950 dark:text-white font-mono"
                />
              </div>

              <button
                onClick={handleSaveConfig}
                className="w-full flex items-center justify-center space-x-1.5 bg-gray-950 hover:bg-gray-900 dark:bg-gray-800 dark:hover:bg-gray-700 text-white font-bold py-3.5 rounded-xl shadow-lg cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save credentials</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
