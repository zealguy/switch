import React, { useState } from 'react';
import { 
  Globe, 
  Plus, 
  Trash2, 
  Check, 
  Copy, 
  RefreshCw, 
  ShieldCheck, 
  AlertCircle, 
  ToggleLeft, 
  ToggleRight, 
  Search, 
  ExternalLink,
  CheckCircle2,
  Sliders,
  Radio,
  FileJson,
  Activity
} from 'lucide-react';

export interface WebhookConfig {
  id: string;
  name: string;
  provider: 'Alibaba' | 'AliExpress' | 'CJ Dropshipping' | 'Spocket' | 'Local Ghanaian' | 'Custom';
  url: string;
  secret: string;
  status: 'Active' | 'Paused';
  createdAt: string;
  lastTriggered?: string;
  subscribedEvents: string[];
}

export default function SupplierWebhookManager() {
  // 1. Initial State for registered webhooks
  const [webhooks, setWebhooks] = useState<WebhookConfig[]>([
    {
      id: 'wh-1',
      name: 'Alibaba Inventory Synchronizer',
      provider: 'Alibaba',
      url: 'https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/alibaba-inventory',
      secret: 'whsec_Ali9938ZhouEliteOEMXyz99281284',
      status: 'Active',
      createdAt: '2026-06-12 11:20',
      lastTriggered: '2026-07-12 10:45',
      subscribedEvents: ['product.updated', 'inventory.low']
    },
    {
      id: 'wh-2',
      name: 'CJ Dropshipping Order Fullfillment',
      provider: 'CJ Dropshipping',
      url: 'https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/cj-fulfillment',
      secret: 'whsec_CJd88299A11xOpqZ00293817aBcdEfGh',
      status: 'Active',
      createdAt: '2026-06-18 14:05',
      lastTriggered: '2026-07-12 09:12',
      subscribedEvents: ['order.created']
    },
    {
      id: 'wh-3',
      name: 'Kofi Dispatch Courier Webhook',
      provider: 'Local Ghanaian',
      url: 'https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/kofi-dispatch',
      secret: 'whsec_KofiMomoRiderPrepaidSecured2026',
      status: 'Paused',
      createdAt: '2026-07-01 09:15',
      lastTriggered: '2026-07-11 16:22',
      subscribedEvents: ['shipment.status_updated']
    }
  ]);

  // 2. Add New Webhook Form States
  const [newWebhook, setNewWebhook] = useState({
    name: '',
    provider: 'Alibaba' as WebhookConfig['provider'],
    url: '',
    secret: '',
    status: 'Active' as WebhookConfig['status'],
    subscribedEvents: ['product.updated']
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Helper to copy text to clipboard
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // Helper to generate a random secret key
  const handleGenerateSecret = () => {
    const randomChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = 'whsec_';
    for (let i = 0; i < 24; i++) {
      result += randomChars.charAt(Math.floor(Math.random() * randomChars.length));
    }
    setNewWebhook(prev => ({ ...prev, secret: result }));
  };

  // Trigger brief alert notification
  const triggerNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // Submit/Add New Webhook
  const handleAddWebhook = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newWebhook.name.trim()) {
      triggerNotification('error', 'Please specify a unique receiver name.');
      return;
    }

    if (!newWebhook.url.trim() || !newWebhook.url.startsWith('http')) {
      triggerNotification('error', 'Payload endpoint must be a valid URL starting with http:// or https://');
      return;
    }

    const secretKey = newWebhook.secret.trim() || 'whsec_' + Math.random().toString(36).substring(2, 15);

    const created: WebhookConfig = {
      id: 'wh-' + Date.now(),
      name: newWebhook.name.trim(),
      provider: newWebhook.provider,
      url: newWebhook.url.trim(),
      secret: secretKey,
      status: newWebhook.status,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      subscribedEvents: newWebhook.subscribedEvents
    };

    setWebhooks(prev => [...prev, created]);
    
    // Reset form
    setNewWebhook({
      name: '',
      provider: 'Alibaba',
      url: '',
      secret: '',
      status: 'Active',
      subscribedEvents: ['product.updated']
    });
    
    setShowAddForm(false);
    triggerNotification('success', `Successfully registered webhook "${created.name}" for ${created.provider}!`);
  };

  // Toggle status (Active / Paused)
  const handleToggleStatus = (id: string) => {
    setWebhooks(prev => prev.map(wh => {
      if (wh.id === id) {
        const nextStatus = wh.status === 'Active' ? 'Paused' : 'Active';
        triggerNotification('success', `Webhook "${wh.name}" is now ${nextStatus}`);
        return { ...wh, status: nextStatus };
      }
      return wh;
    }));
  };

  // Delete webhook configuration
  const handleDeleteWebhook = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete the webhook "${name}"? This action stops receiving catalog and inventory syncs from this endpoint.`)) {
      setWebhooks(prev => prev.filter(wh => wh.id !== id));
      triggerNotification('success', `Successfully deleted webhook "${name}"`);
    }
  };

  // Filtered webhooks based on query
  const filteredWebhooks = webhooks.filter(wh => 
    wh.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    wh.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
    wh.url.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Dynamic Alerts Banner */}
      {notification && (
        <div className={`p-4 rounded-xl flex items-center gap-3 border shadow-sm transition-all duration-300 animate-in fade-in-50 ${
          notification.type === 'success' 
            ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 text-emerald-800 dark:text-emerald-300' 
            : 'bg-red-50 dark:bg-red-950/20 border-red-200 text-red-850 dark:text-red-300'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          )}
          <span className="text-xs font-semibold">{notification.message}</span>
        </div>
      )}

      {/* Main Container */}
      <div className="bg-white dark:bg-gray-950 rounded-3xl border border-gray-150 dark:border-gray-900 shadow-sm overflow-hidden">
        {/* Banner Section */}
        <div className="bg-gradient-to-r from-gray-900 via-gray-950 to-gray-900 text-white p-6 border-b border-gray-850">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-[#FF6B00]/10 rounded-lg text-[#FF6B00]">
                  <Globe className="w-4 h-4" />
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">ADMIN OPERATIONS</span>
              </div>
              <h3 className="font-display font-black text-lg text-white mt-1.5 tracking-tight">
                Supplier Webhook Manager
              </h3>
              <p className="text-[11px] text-gray-400 max-w-2xl mt-1 leading-relaxed">
                Connect real-time HTTP POST callback targets to trigger automated stock level synchronization, price updates, and delivery alerts directly from drop-shipping and bulk wholesale providers.
              </p>
            </div>
            
            <button
              onClick={() => {
                setShowAddForm(!showAddForm);
                if (!showAddForm && !newWebhook.secret) {
                  handleGenerateSecret();
                }
              }}
              className="bg-[#FF6B00] hover:bg-[#E05E00] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5 self-start sm:self-center cursor-pointer select-none"
            >
              <Plus className="w-4 h-4" />
              <span>{showAddForm ? 'Close Intake Form' : 'Register New Webhook'}</span>
            </button>
          </div>
        </div>

        {/* Content Layout */}
        <div className="p-6 space-y-6">
          
          {/* Form Expandable Section */}
          {showAddForm && (
            <form onSubmit={handleAddWebhook} className="bg-gray-50/70 dark:bg-gray-900/40 p-5 rounded-2xl border border-gray-150 dark:border-gray-800/80 space-y-4 animate-in slide-in-from-top duration-250">
              <div className="flex items-center justify-between border-b border-gray-200/60 dark:border-gray-800 pb-2">
                <span className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-[#FF6B00]" />
                  Add New Webhook Integration Configuration
                </span>
                <span className="text-[10px] text-[#FF6B00] font-mono">HMAC-SHA256 SECURED</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                {/* Name field */}
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Receiver Endpoint Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Shenzhen Stock Updates"
                    value={newWebhook.name}
                    onChange={(e) => setNewWebhook(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/30"
                  />
                </div>

                {/* Provider Select */}
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Associated Marketplace Provider *</label>
                  <select
                    value={newWebhook.provider}
                    onChange={(e) => setNewWebhook(prev => ({ ...prev, provider: e.target.value as any }))}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/30"
                  >
                    <option value="Alibaba">Alibaba International</option>
                    <option value="AliExpress">AliExpress Wholesalers</option>
                    <option value="CJ Dropshipping">CJ Dropshipping Electronics</option>
                    <option value="Spocket">Spocket Premium</option>
                    <option value="Local Ghanaian">Local Ghanaian Distributor</option>
                    <option value="Custom">Custom API Handler</option>
                  </select>
                </div>

                {/* Status Selection */}
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Default Connection Status</label>
                  <select
                    value={newWebhook.status}
                    onChange={(e) => setNewWebhook(prev => ({ ...prev, status: e.target.value as any }))}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/30"
                  >
                    <option value="Active">Active (Consume payloads immediately)</option>
                    <option value="Paused">Paused (Drop payloads silently)</option>
                  </select>
                </div>

                {/* Destination URL */}
                <div className="space-y-1 md:col-span-2">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Payload Callback URL (SSL Required) *</label>
                  <input
                    type="url"
                    required
                    placeholder="https://your-domain-api/webhooks/intake"
                    value={newWebhook.url}
                    onChange={(e) => setNewWebhook(prev => ({ ...prev, url: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/30"
                  />
                </div>

                {/* HMAC Verification Token */}
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-350 flex justify-between items-center">
                    <span>HMAC Sign Secret *</span>
                    <button
                      type="button"
                      onClick={handleGenerateSecret}
                      className="text-[#FF6B00] hover:underline font-bold text-[10px] flex items-center gap-0.5"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Generate Token
                    </button>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="whsec_..."
                    value={newWebhook.secret}
                    onChange={(e) => setNewWebhook(prev => ({ ...prev, secret: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/30"
                  />
                </div>
              </div>

              {/* Subscribed events selection */}
              <div className="space-y-1.5 text-xs">
                <span className="font-bold text-gray-700 dark:text-gray-350 block">Subscribed Event Nodes:</span>
                <div className="flex flex-wrap gap-4 bg-white dark:bg-gray-950 p-3 rounded-xl border border-gray-150 dark:border-gray-800">
                  {['product.updated', 'inventory.low', 'order.created', 'shipment.status_updated'].map(ev => {
                    const isChecked = newWebhook.subscribedEvents.includes(ev);
                    return (
                      <label key={ev} className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (isChecked) {
                              setNewWebhook(prev => ({
                                ...prev,
                                subscribedEvents: prev.subscribedEvents.filter(e => e !== ev)
                              }));
                            } else {
                              setNewWebhook(prev => ({
                                ...prev,
                                subscribedEvents: [...prev.subscribedEvents, ev]
                              }));
                            }
                          }}
                          className="rounded text-[#FF6B00] focus:ring-[#FF6B00] border-gray-350"
                        />
                        <span className="font-mono text-[11px] text-gray-700 dark:text-gray-300">{ev}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Action row */}
              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 bg-white hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-850 text-gray-750 dark:text-gray-200 rounded-lg border border-gray-200 dark:border-gray-800 transition-all font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#FF6B00] hover:bg-[#E05E00] text-white rounded-lg font-bold shadow-md transition-all cursor-pointer"
                >
                  Register Webhook Connection
                </button>
              </div>
            </form>
          )}

          {/* Webhooks Search bar and Stats summary */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="relative text-xs w-full sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search webhooks by name, provider or URL..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-2 w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-[11px] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20"
              />
            </div>

            <div className="flex items-center gap-3 text-[10px] font-mono text-gray-400">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <strong>{webhooks.filter(w => w.status === 'Active').length}</strong> Active Integrations
              </span>
              <span>•</span>
              <span><strong>{webhooks.length}</strong> Registered Total</span>
            </div>
          </div>

          {/* Registered webhooks Table */}
          <div className="border border-gray-150 dark:border-gray-900 rounded-2xl overflow-hidden bg-white dark:bg-gray-950 shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900 text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-150 dark:border-gray-900">
                    <th className="px-4 py-3">Marketplace Provider</th>
                    <th className="px-4 py-3">Integration Name</th>
                    <th className="px-4 py-3">Payload Target URL</th>
                    <th className="px-4 py-3">Subscribed Events</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 dark:divide-gray-900">
                  {filteredWebhooks.map(wh => (
                    <tr 
                      key={wh.id} 
                      className="hover:bg-gray-50/50 dark:hover:bg-gray-900/40 transition-colors"
                    >
                      {/* Provider Badge */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-semibold font-mono ${
                          wh.provider === 'Alibaba' 
                            ? 'bg-orange-50 text-orange-600 border border-orange-200 dark:bg-orange-950/20 dark:border-orange-900/30'
                            : wh.provider === 'AliExpress'
                            ? 'bg-red-50 text-red-600 border border-red-200 dark:bg-red-950/20 dark:border-red-900/30'
                            : wh.provider === 'CJ Dropshipping'
                            ? 'bg-blue-50 text-blue-600 border border-blue-200 dark:bg-blue-950/20 dark:border-blue-900/30'
                            : wh.provider === 'Spocket'
                            ? 'bg-purple-50 text-purple-600 border border-purple-200 dark:bg-purple-950/20 dark:border-purple-900/30'
                            : 'bg-teal-50 text-teal-600 border border-teal-200 dark:bg-teal-950/20 dark:border-teal-900/30'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            wh.provider === 'Alibaba' ? 'bg-orange-500' : wh.provider === 'AliExpress' ? 'bg-red-500' : wh.provider === 'CJ Dropshipping' ? 'bg-blue-500' : wh.provider === 'Spocket' ? 'bg-purple-500' : 'bg-teal-500'
                          }`} />
                          {wh.provider}
                        </span>
                      </td>

                      {/* Connection Name */}
                      <td className="px-4 py-4">
                        <div className="font-bold text-gray-900 dark:text-white">{wh.name}</div>
                        <div className="text-[10px] text-gray-400 font-mono mt-0.5">Created: {wh.createdAt}</div>
                      </td>

                      {/* URL with Copy action */}
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2 max-w-sm">
                          <span className="font-mono text-[10px] text-gray-500 dark:text-gray-400 truncate select-all bg-gray-50 dark:bg-gray-900/60 p-1.5 rounded-lg border border-gray-150 dark:border-gray-800/60 block w-full">
                            {wh.url}
                          </span>
                          <button
                            onClick={() => handleCopy(wh.url, wh.id + '-url')}
                            title="Copy Callback URL"
                            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-850 rounded-md transition-all cursor-pointer"
                          >
                            {copiedId === wh.id + '-url' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Subscribed event topics list */}
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {wh.subscribedEvents.map(e => (
                            <span 
                              key={e} 
                              className="text-[9px] font-mono bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-1.5 py-0.5 rounded border border-gray-150 dark:border-gray-750"
                            >
                              {e}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Connection status and Toggle action */}
                      <td className="px-4 py-4 whitespace-nowrap text-center">
                        <button
                          onClick={() => handleToggleStatus(wh.id)}
                          title={`Click to ${wh.status === 'Active' ? 'Pause' : 'Activate'}`}
                          className="inline-flex items-center gap-1.5 cursor-pointer focus:outline-none"
                        >
                          <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-md ${
                            wh.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/25 dark:text-emerald-300'
                              : 'bg-amber-50 text-amber-600 dark:bg-amber-950/25 dark:text-amber-300'
                          }`}>
                            {wh.status}
                          </span>
                          {wh.status === 'Active' ? (
                            <ToggleRight className="w-6 h-6 text-emerald-500 shrink-0" />
                          ) : (
                            <ToggleLeft className="w-6 h-6 text-gray-300 shrink-0" />
                          )}
                        </button>
                      </td>

                      {/* Actions: delete webhook */}
                      <td className="px-4 py-4 whitespace-nowrap text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => handleDeleteWebhook(wh.id, wh.name)}
                            title="Delete Webhook Configuration"
                            className="p-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/15 dark:hover:bg-red-950/30 text-red-500 border border-red-100 dark:border-red-900/30 rounded-lg transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredWebhooks.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-gray-400 italic text-[11px] bg-gray-50/50 dark:bg-gray-900/20">
                        No registered webhooks found matching your filters. Click "Register New Webhook" to create one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Secure Handshake Notice */}
          <div className="p-4 bg-amber-500/5 dark:bg-amber-500/2 rounded-2xl border border-amber-500/15 flex items-start gap-3 text-[10px] leading-relaxed text-gray-500 dark:text-gray-400">
            <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <strong className="text-gray-800 dark:text-gray-200">Webhook Signature Handshake Protocol:</strong>
              <p className="mt-0.5">
                Each incoming POST request is hashed with the assigned HMAC secret key inside the custom header <code className="font-mono bg-gray-100 dark:bg-gray-900 px-1 py-0.2 rounded text-[#FF6B00]">x-signature-hmac-sha256</code>. 
                Our backend server parses this header and strictly drops any callback packets that do not verify correctly, securing your Accra operations from external threat vectors.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
