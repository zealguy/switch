import React, { useState } from 'react';
import { 
  Globe, 
  Settings, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Terminal, 
  Send, 
  Plus, 
  Trash2, 
  FileJson, 
  Copy, 
  Check, 
  AlertTriangle,
  RefreshCw,
  Search,
  Filter,
  ShieldAlert,
  Sliders,
  Edit3,
  ExternalLink,
  Info,
  CheckSquare,
  Square
} from 'lucide-react';

export interface WebhookEndpoint {
  id: string;
  name: string;
  providerType: 'Alibaba' | 'AliExpress' | 'CJ Dropshipping' | 'Spocket' | 'Local Ghanaian' | 'Custom';
  url: string;
  secret: string;
  events: string[];
  status: 'Active' | 'Paused';
  createdAt: string;
  lastTriggered?: string;
  failureRate: number; // failure rate %
}

export interface WebhookLog {
  id: string;
  timestamp: string;
  providerType: string;
  endpointName: string;
  event: string;
  url: string;
  status: 'success' | 'failed';
  statusCode: number;
  responseTimeMs: number;
  payload: string;
  headers: string;
  errorMessage?: string;
}

export default function WebhookConfiguration() {
  // 1. Webhook Endpoints State
  const [endpoints, setEndpoints] = useState<WebhookEndpoint[]>([
    {
      id: 'wh-ep-1',
      name: 'Alibaba Stock & Inventory Sync',
      providerType: 'Alibaba',
      url: 'https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/alibaba-inventory',
      secret: 'whsec_Ali9938ZhouEliteOEMXyz99281284',
      events: ['product.updated', 'inventory.low'],
      status: 'Active',
      createdAt: '2026-06-12 11:20',
      lastTriggered: '2026-07-12 10:45',
      failureRate: 2.4
    },
    {
      id: 'wh-ep-2',
      name: 'CJ Dropshipping Order Fulfillment Listener',
      providerType: 'CJ Dropshipping',
      url: 'https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/cj-fulfillment',
      secret: 'whsec_CJd88299A11xOpqZ00293817aBcdEfGh',
      events: ['order.created', 'product.updated'],
      status: 'Active',
      createdAt: '2026-06-18 14:05',
      lastTriggered: '2026-07-12 09:12',
      failureRate: 0.0
    },
    {
      id: 'wh-ep-3',
      name: 'Kofi Dispatch Courier Webhook',
      providerType: 'Local Ghanaian',
      url: 'https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/kofi-dispatch',
      secret: 'whsec_KofiMomoRiderPrepaidSecured2026',
      events: ['shipment.status_updated'],
      status: 'Active',
      createdAt: '2026-07-01 09:15',
      lastTriggered: '2026-07-11 16:22',
      failureRate: 15.2
    }
  ]);

  // 2. Webhook Event Delivery Logs State
  const [logs, setLogs] = useState<WebhookLog[]>([
    {
      id: 'log-wh-201',
      timestamp: '2026-07-12 10:45:12',
      providerType: 'Alibaba',
      endpointName: 'Alibaba Stock & Inventory Sync',
      event: 'product.updated',
      url: 'https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/alibaba-inventory',
      status: 'success',
      statusCode: 200,
      responseTimeMs: 142,
      payload: JSON.stringify({
        event: "product.updated",
        timestamp: "2026-07-12T10:45:11Z",
        provider: "Alibaba",
        data: {
          sku: "ALIBABA-OMEN-16-I9",
          previous_stock: 12,
          current_stock: 10,
          price_usd: 1250,
          changed_attributes: ["stock"]
        }
      }, null, 2),
      headers: JSON.stringify({
        "host": "ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app",
        "user-agent": "Alibaba-Webhook-Daemon/v3.1",
        "content-type": "application/json",
        "x-alibaba-signature-sha256": "3cb49a0a18772f9d8b1c4e9fa88921df65daef12a78e",
        "x-forwarded-for": "47.89.22.18"
      }, null, 2)
    },
    {
      id: 'log-wh-202',
      timestamp: '2026-07-12 09:12:44',
      providerType: 'CJ Dropshipping',
      endpointName: 'CJ Dropshipping Order Fulfillment Listener',
      event: 'order.created',
      url: 'https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/cj-fulfillment',
      status: 'success',
      statusCode: 200,
      responseTimeMs: 195,
      payload: JSON.stringify({
        event: "order.created",
        timestamp: "2026-07-12T09:12:43Z",
        provider: "CJ Dropshipping",
        data: {
          sku: "CJ-ELEC-4420-SLATE",
          po_number: "PO-GH-9921",
          quantity: 2,
          currency: "USD",
          total_price: 25.98
        }
      }, null, 2),
      headers: JSON.stringify({
        "host": "ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app",
        "user-agent": "CJdropshipping-Gateway/1.2",
        "content-type": "application/json",
        "x-cj-signature": "f290d8a77c8e9b1029cda8f89bc",
        "x-forwarded-for": "104.244.42.1"
      }, null, 2)
    },
    {
      id: 'log-wh-203',
      timestamp: '2026-07-11 16:22:15',
      providerType: 'Local Ghanaian',
      endpointName: 'Kofi Dispatch Courier Webhook',
      event: 'shipment.status_updated',
      url: 'https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/kofi-dispatch',
      status: 'failed',
      statusCode: 500,
      responseTimeMs: 1540,
      errorMessage: 'Local system database pool connection timed out during GPS ping coordinate parsing.',
      payload: JSON.stringify({
        event: "shipment.status_updated",
        timestamp: "2026-07-11T16:22:14Z",
        provider: "Local Ghanaian (Kofi Dispatch)",
        data: {
          tracking_id: "KD-ACCRA-4291",
          rider_name: "Emmanuel Boateng",
          rider_phone: "+233 55 401 2291",
          status: "TRANSIT_DELAY",
          last_gps_coordinates: "5.6037° N, 0.1870° W",
          estimated_arrival_minutes: 45
        }
      }, null, 2),
      headers: JSON.stringify({
        "host": "ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app",
        "user-agent": "KofiDispatch-RiderAgent-Daemon/4.0",
        "content-type": "application/json",
        "x-kofi-signature": "993cda82a17088bfb891e2b0de77",
        "x-forwarded-for": "197.251.12.9"
      }, null, 2)
    }
  ]);

  // 3. Modals and Forms States
  const [showFormModal, setShowFormModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedEndpointId, setSelectedEndpointId] = useState<string | null>(null);

  // Form Fields State
  const [epName, setEpName] = useState('');
  const [epProviderType, setEpProviderType] = useState<WebhookEndpoint['providerType']>('Alibaba');
  const [epUrl, setEpUrl] = useState('');
  const [epSecret, setEpSecret] = useState('');
  const [epEvents, setEpEvents] = useState<string[]>(['product.updated']);
  const [epStatus, setEpStatus] = useState<'Active' | 'Paused'>('Active');

  // 4. Webhook Event Simulator Playground State
  const [simEndpointId, setSimEndpointId] = useState<string>('wh-ep-1');
  const [simEvent, setSimEvent] = useState<string>('product.updated');
  const [simStatusCode, setSimStatusCode] = useState<number>(200);
  const [simCustomPayload, setSimCustomPayload] = useState<string>('');
  const [isSimulating, setIsSimulating] = useState(false);

  // 5. Interface Search & Logs Interactivity State
  const [selectedLog, setSelectedLog] = useState<WebhookLog | null>(logs[0]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'success' | 'failed'>('all');

  // Helper to generate a strong random Webhook Secret
  const generateSecret = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let secret = 'whsec_';
    for (let i = 0; i < 32; i++) {
      secret += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setEpSecret(secret);
  };

  // Helper to copy strings to clipboard
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // Open creation modal
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedEndpointId(null);
    setEpName('');
    setEpProviderType('Alibaba');
    setEpUrl('https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/');
    setEpSecret('');
    setEpEvents(['product.updated']);
    setEpStatus('Active');
    generateSecret(); // prefill secret
    setShowFormModal(true);
  };

  // Open editing modal
  const openEditModal = (ep: WebhookEndpoint) => {
    setModalMode('edit');
    setSelectedEndpointId(ep.id);
    setEpName(ep.name);
    setEpProviderType(ep.providerType);
    setEpUrl(ep.url);
    setEpSecret(ep.secret);
    setEpEvents(ep.events);
    setEpStatus(ep.status);
    setShowFormModal(true);
  };

  // Save/Submit Form (Register OR Edit)
  const handleSaveEndpoint = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!epName.trim()) {
      alert('Please specify a receiver name.');
      return;
    }
    if (!epUrl.trim() || !epUrl.startsWith('http')) {
      alert('Please enter a valid target URL starting with http:// or https://');
      return;
    }
    if (!epSecret.trim()) {
      alert('A Secret verification token is required to secure the communications.');
      return;
    }
    if (epEvents.length === 0) {
      alert('Please subscribe to at least one event topic.');
      return;
    }

    if (modalMode === 'create') {
      const newEndpoint: WebhookEndpoint = {
        id: 'wh-ep-' + Date.now(),
        name: epName,
        providerType: epProviderType,
        url: epUrl,
        secret: epSecret,
        events: epEvents,
        status: epStatus,
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        failureRate: 0.0
      };

      setEndpoints([...endpoints, newEndpoint]);
      setShowFormModal(false);
      alert(`🎉 Webhook receiver "${epName}" registered successfully!`);
    } else {
      // Edit mode
      setEndpoints(endpoints.map(ep => 
        ep.id === selectedEndpointId 
          ? { ...ep, name: epName, providerType: epProviderType, url: epUrl, secret: epSecret, events: epEvents, status: epStatus } 
          : ep
      ));
      setShowFormModal(false);
      alert(`🎉 Webhook configuration updated successfully!`);
    }
  };

  // Toggle endpoints state
  const handleToggleStatus = (id: string) => {
    setEndpoints(endpoints.map(ep => 
      ep.id === id ? { ...ep, status: ep.status === 'Active' ? 'Paused' : 'Active' } : ep
    ));
  };

  // Delete webhook endpoint
  const handleDeleteEndpoint = (id: string, name: string) => {
    if (confirm(`Are you absolutely sure you want to delete the Webhook Receiver "${name}"?\nThis action cannot be undone and any future requests from this partner will be ignored.`)) {
      setEndpoints(endpoints.filter(ep => ep.id !== id));
      alert(`Deleted "${name}" webhook subscription.`);
    }
  };

  // Event Subscription checkbox toggle helper
  const handleToggleEvent = (eventName: string) => {
    if (epEvents.includes(eventName)) {
      setEpEvents(epEvents.filter(e => e !== eventName));
    } else {
      setEpEvents([...epEvents, eventName]);
    }
  };

  // Simulator Engine
  const triggerSimulation = () => {
    const targetEp = endpoints.find(e => e.id === simEndpointId);
    if (!targetEp) {
      alert('Select an endpoint receiver configuration to run the simulation.');
      return;
    }

    setIsSimulating(true);

    setTimeout(() => {
      let finalPayloadStr = '';

      if (simCustomPayload.trim()) {
        finalPayloadStr = simCustomPayload;
      } else {
        // Pre-built templates depending on provider & event
        if (simEvent === 'product.updated') {
          finalPayloadStr = JSON.stringify({
            event: "product.updated",
            timestamp: new Date().toISOString(),
            provider: targetEp.providerType,
            data: {
              sku: `MK-${targetEp.providerType.toUpperCase().substring(0, 3)}-${Math.floor(1000 + Math.random() * 9000)}`,
              name: "Simulated Wholesale Hardware Bundle",
              stock_level: Math.floor(Math.random() * 120),
              price_ghs: Math.round(450 + Math.random() * 2000),
              warehouse_location: "Adabraka Main Store, Accra"
            }
          }, null, 2);
        } else if (simEvent === 'inventory.low') {
          finalPayloadStr = JSON.stringify({
            event: "inventory.low",
            timestamp: new Date().toISOString(),
            provider: targetEp.providerType,
            data: {
              sku: "SIM-GL-902",
              alert_limit: 10,
              current_quantity: 4,
              notes: "Please initiate auto-replenishment routing immediately."
            }
          }, null, 2);
        } else if (simEvent === 'order.created') {
          finalPayloadStr = JSON.stringify({
            event: "order.created",
            timestamp: new Date().toISOString(),
            provider: targetEp.providerType,
            data: {
              supplier_po_reference: `PO-${Math.floor(100000 + Math.random() * 900000)}`,
              total_invoice_amount: 1550.00,
              recipient: "SwiftCom Accra Warehouse",
              courier: "DHL Express Ghana"
            }
          }, null, 2);
        } else {
          finalPayloadStr = JSON.stringify({
            event: "shipment.status_updated",
            timestamp: new Date().toISOString(),
            provider: targetEp.providerType,
            data: {
              tracking_id: `TRK-${Math.floor(1000000 + Math.random() * 9000000)}`,
              status: "ARRIVED_ACCRA_AIRPORT",
              authorized_agent: "Mensah Freight Services"
            }
          }, null, 2);
        }
      }

      const isSuccess = simStatusCode >= 200 && simStatusCode < 300;
      const newLogId = 'log-wh-' + Math.floor(300 + Math.random() * 700);
      
      const newLog: WebhookLog = {
        id: newLogId,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        providerType: targetEp.providerType,
        endpointName: targetEp.name,
        event: simEvent,
        url: targetEp.url,
        status: isSuccess ? 'success' : 'failed',
        statusCode: simStatusCode,
        responseTimeMs: Math.floor(65 + Math.random() * 320),
        payload: finalPayloadStr,
        errorMessage: isSuccess ? undefined : `Simulated gateway connection error (${simStatusCode}). Remote webhook responder rejected current payload structure.`,
        headers: JSON.stringify({
          "host": "ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app",
          "user-agent": `${targetEp.providerType}-WebhookAgent/v2.5`,
          "content-type": "application/json",
          "x-signature-hmac-sha256": "8fa8d7e6e5a4d3c2b1a0e9f8d7c6b5a4f3e2d1c0b0a",
          "x-request-id": `req_${Math.random().toString(36).substring(2, 10)}`
        }, null, 2)
      };

      const updatedLogs = [newLog, ...logs];
      setLogs(updatedLogs);
      setSelectedLog(newLog);
      setIsSimulating(false);
      setSimCustomPayload('');

      // Recalculate failure rate dynamically & update lastTriggered
      setEndpoints(endpoints.map(ep => {
        if (ep.id === targetEp.id) {
          const totalCalls = updatedLogs.filter(l => l.endpointName === ep.name).length;
          const failedCalls = updatedLogs.filter(l => l.endpointName === ep.name && l.status === 'failed').length;
          const newFailureRate = Math.round((failedCalls / totalCalls) * 1000) / 10;
          return { 
            ...ep, 
            lastTriggered: newLog.timestamp, 
            failureRate: newFailureRate 
          };
        }
        return ep;
      }));

    }, 800);
  };

  const filteredLogs = logs.filter(l => {
    const matchesSearch = l.endpointName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          l.event.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          l.statusCode.toString().includes(searchTerm) ||
                          l.providerType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* HEADER BANNER ZONE */}
      <div className="bg-gradient-to-r from-[#1A1F2C] to-[#0D1017] text-white p-6 rounded-3xl border border-gray-800 shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#FF6B00] flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 animate-pulse text-[#FF6B00]" />
            PARTNER INTERFACE SETTINGS
          </span>
          <h3 className="font-display font-extrabold text-xl mt-1 tracking-tight">
            Webhook Delivery Manager & Sandbox
          </h3>
          <p className="text-[11px] text-gray-400 max-w-3xl mt-1 leading-relaxed">
            Register and manage SSL-secured inbound webhook URLs for Alibaba, AliExpress, CJ Dropshipping, Spocket, and local courier agencies in Accra. Keep inventories and stock level counts synchronized perfectly with secure HMAC verification.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-[#FF6B00] hover:bg-[#E05E00] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer select-none shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Onboard Partner Webhook</span>
        </button>
      </div>

      {/* ENDPOINTS SECTION */}
      <div className="bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-900 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="font-display font-extrabold text-xs uppercase tracking-wider text-[#FF6B00]">Registered Webhook Receivers</h4>
            <p className="text-[10px] text-gray-400 mt-0.5">Configure target routes on our Node backend to capture and digest catalog feeds from partners.</p>
          </div>
          <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-md text-emerald-600 font-mono font-bold flex items-center gap-1 self-start">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
            HMAC SHA-256 Enabled
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {endpoints.map(ep => (
            <div 
              key={ep.id} 
              className={`bg-gray-50/50 dark:bg-gray-900/20 border p-4 rounded-2xl flex flex-col justify-between space-y-3.5 transition-all shadow-xs ${
                ep.status === 'Active' ? 'border-gray-150 dark:border-gray-800' : 'border-dashed border-gray-250 dark:border-gray-800 opacity-65'
              }`}
            >
              <div className="space-y-3">
                {/* Header row: Name, Partner Type Badge */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h5 className="font-bold text-xs text-gray-900 dark:text-white line-clamp-1" title={ep.name}>{ep.name}</h5>
                    <span className="inline-flex items-center gap-1 text-[9px] font-mono text-[#FF6B00] uppercase font-bold mt-0.5">
                      <span className="w-1 h-1 bg-[#FF6B00] rounded-full"></span>
                      Provider: {ep.providerType}
                    </span>
                  </div>
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                    ep.status === 'Active' 
                      ? 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/30' 
                      : 'bg-amber-500/15 text-amber-600 border border-amber-500/30'
                  }`}>
                    {ep.status}
                  </span>
                </div>

                {/* Destination & Secret Fields */}
                <div className="space-y-2 text-[10px]">
                  <div className="bg-white dark:bg-gray-900/60 p-2 rounded-xl border border-gray-150 dark:border-gray-800/80 space-y-1">
                    <div className="flex items-center justify-between text-gray-400 text-[8px] uppercase tracking-wider">
                      <span>Payload Destination URL</span>
                      <button 
                        onClick={() => handleCopy(ep.url, ep.id + '-url')}
                        className="text-[#FF6B00] hover:underline flex items-center gap-0.5 font-bold cursor-pointer"
                      >
                        {copiedId === ep.id + '-url' ? <Check className="w-2.5 h-2.5 text-emerald-500" /> : <Copy className="w-2.5 h-2.5" />}
                        <span>{copiedId === ep.id + '-url' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <p className="font-mono text-gray-800 dark:text-gray-200 truncate select-all">{ep.url}</p>
                  </div>

                  <div className="bg-white dark:bg-gray-900/60 p-2 rounded-xl border border-gray-150 dark:border-gray-800/80 space-y-1">
                    <div className="flex items-center justify-between text-gray-400 text-[8px] uppercase tracking-wider">
                      <span>HMAC Secret Sign-Key</span>
                      <button 
                        onClick={() => handleCopy(ep.secret, ep.id + '-sec')}
                        className="text-[#FF6B00] hover:underline flex items-center gap-0.5 font-bold cursor-pointer"
                      >
                        {copiedId === ep.id + '-sec' ? <Check className="w-2.5 h-2.5 text-emerald-500" /> : <Copy className="w-2.5 h-2.5" />}
                        <span>{copiedId === ep.id + '-sec' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <p className="font-mono text-gray-700 dark:text-gray-300 truncate select-all">{ep.secret}</p>
                  </div>
                </div>

                {/* Event node registrations */}
                <div className="space-y-1">
                  <span className="text-[8px] uppercase font-bold text-gray-400 tracking-wider">Subscribed Event Nodes:</span>
                  <div className="flex flex-wrap gap-1">
                    {ep.events.map(ev => (
                      <span key={ev} className="text-[9px] font-mono bg-gray-150 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-1.5 py-0.5 rounded">
                        {ev}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Status and Health Info Footer */}
              <div className="border-t border-gray-150 dark:border-gray-800/60 pt-2 flex items-center justify-between text-[9px] text-gray-400">
                <span>Last Call: <strong className="text-gray-700 dark:text-gray-200 font-mono">{ep.lastTriggered || 'Never'}</strong></span>
                <span className="flex items-center gap-1">
                  <span>Fail Rate:</span>
                  <strong className={ep.failureRate > 10 ? 'text-red-500 font-mono font-bold' : ep.failureRate > 0 ? 'text-amber-500 font-mono font-bold' : 'text-emerald-500 font-mono font-bold'}>
                    {ep.failureRate}%
                  </strong>
                </span>
              </div>

              {/* Control Action Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => handleToggleStatus(ep.id)}
                  className={`flex-1 text-[10px] font-bold py-1.5 rounded-lg border transition-all cursor-pointer select-none ${
                    ep.status === 'Active'
                      ? 'bg-amber-50 hover:bg-amber-100 text-amber-600 border-amber-100 dark:bg-amber-950/10 dark:hover:bg-amber-950/20 dark:border-amber-900/30'
                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border-emerald-100 dark:bg-emerald-950/10 dark:hover:bg-emerald-950/20 dark:border-emerald-900/30'
                  }`}
                >
                  {ep.status === 'Active' ? 'Pause' : 'Activate'}
                </button>
                <button
                  onClick={() => openEditModal(ep)}
                  className="p-1.5 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 dark:bg-gray-900 dark:hover:bg-gray-850 dark:border-gray-800 dark:text-gray-300 rounded-lg transition-all cursor-pointer"
                  title="Edit Configuration"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeleteEndpoint(ep.id, ep.name)}
                  className="p-1.5 bg-red-50 hover:bg-red-100 text-red-500 border border-red-100 rounded-lg dark:bg-red-950/10 dark:hover:bg-red-950/25 dark:border-red-900/30 transition-all cursor-pointer"
                  title="Delete Webhook"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {endpoints.length === 0 && (
            <div className="col-span-3 text-center py-10 bg-gray-50 dark:bg-gray-900/30 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
              <Globe className="w-8 h-8 text-gray-350 mx-auto mb-2 animate-bounce" />
              <p className="text-xs text-gray-500 font-bold">No partner webhook configurations defined.</p>
              <button 
                onClick={openCreateModal}
                className="mt-2 text-[#FF6B00] hover:underline font-bold text-xs"
              >
                Onboard one now &rarr;
              </button>
            </div>
          )}
        </div>
      </div>

      {/* LOWER GRID: SIMULATOR & LOGS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: SIMULATOR */}
        <div className="lg:col-span-4 bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-900 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#FF6B00] flex items-center gap-1">
              <Sliders className="w-3 h-3 text-[#FF6B00]" />
              INTEGRATION PLAYGROUND
            </span>
            <h4 className="font-bold text-sm text-gray-900 dark:text-white mt-0.5">Simulate Partner Request</h4>
            <p className="text-[10px] text-gray-500">Inject raw JSON data to test how our backend parses and accepts data. Checks status table delivery logs.</p>

            <div className="space-y-3 text-xs pt-1">
              {/* Select Webhook Endpoint to simulate */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-350">Target Partner Config</label>
                <select
                  value={simEndpointId}
                  onChange={(e) => setSimEndpointId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none"
                >
                  {endpoints.map(ep => (
                    <option key={ep.id} value={ep.id}>
                      {ep.name} ({ep.providerType})
                    </option>
                  ))}
                  {endpoints.length === 0 && <option value="">No Active Endpoints Available</option>}
                </select>
              </div>

              {/* Event Topic select */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-350">Simulation Event Node</label>
                <select
                  value={simEvent}
                  onChange={(e) => setSimEvent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none"
                >
                  <option value="product.updated">product.updated (Catalog / Pricing Change)</option>
                  <option value="inventory.low">inventory.low (Warehouse Shortage Threshold)</option>
                  <option value="order.created">order.created (Automated Purchases / Dropship)</option>
                  <option value="shipment.status_updated">shipment.status_updated (Local Delivery Tracking)</option>
                </select>
              </div>

              {/* Simulated Response HTTP Code */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-350">Simulated Gateway Response Code</label>
                <select
                  value={simStatusCode}
                  onChange={(e) => setSimStatusCode(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none font-mono"
                >
                  <option value={200}>200 OK (Successful Hook Intake)</option>
                  <option value={201}>201 Created (Created Pipeline State)</option>
                  <option value={400}>400 Bad Request (Invalid Signature Hash)</option>
                  <option value={401}>401 Unauthorized (Stale Secret Credentials)</option>
                  <option value={500}>500 Internal Error (System Database Pool Outage)</option>
                </select>
              </div>

              {/* Optional Custom payload textarea */}
              <div className="space-y-1">
                <div className="flex justify-between">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Custom JSON Payload Override</label>
                  <span className="text-[9px] text-[#FF6B00]">Leave empty for template auto-gen</span>
                </div>
                <textarea
                  rows={4}
                  placeholder={`{\n  "custom_sync": true,\n  "payload_sku": "ALIBABA-MOCK"\n}`}
                  value={simCustomPayload}
                  onChange={(e) => setSimCustomPayload(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none font-mono text-[10px] resize-none"
                ></textarea>
              </div>
            </div>
          </div>

          <button
            onClick={triggerSimulation}
            disabled={isSimulating || endpoints.length === 0}
            className="w-full bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed select-none cursor-pointer"
          >
            {isSimulating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Broadcasting simulated POST...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Simulate Webhook Trigger</span>
              </>
            )}
          </button>
        </div>

        {/* RIGHT COLUMN: DELIVERY LOGS & PAYLOADS */}
        <div className="lg:col-span-8 bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-900 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            {/* Header / Search filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-display font-extrabold text-sm text-gray-950 dark:text-white">Webhook Intake Audit Trail</h4>
                <p className="text-[10px] text-gray-400">Historical delivery events captured by local systems. Toggle rows to inspect payload nodes.</p>
              </div>

              {/* Logs search & filters */}
              <div className="flex items-center gap-2">
                <div className="relative text-xs">
                  <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search logs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8 pr-3 py-1.5 w-36 rounded-lg border border-gray-200 dark:border-gray-850 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-[10px] focus:outline-none"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-850 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-[10px] focus:outline-none font-bold cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="success">Success (2xx)</option>
                  <option value="failed">Failed (4xx/5xx)</option>
                </select>
              </div>
            </div>

            {/* Logs List Table */}
            <div className="border border-gray-100 dark:border-gray-900 rounded-2xl overflow-hidden bg-white dark:bg-gray-950 max-h-52 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-gray-50/80 dark:bg-gray-900/80 text-[10px] font-bold text-gray-400 uppercase border-b border-gray-100 dark:border-gray-900">
                    <th className="px-3 py-2.5">HTTP Code</th>
                    <th className="px-3 py-2.5">Time Logged</th>
                    <th className="px-3 py-2.5">Receiver / Provider</th>
                    <th className="px-3 py-2.5">Event Action</th>
                    <th className="px-3 py-2.5 text-right">Latency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-900">
                  {filteredLogs.map(l => (
                    <tr 
                      key={l.id} 
                      onClick={() => setSelectedLog(l)}
                      className={`cursor-pointer hover:bg-gray-50/50 dark:hover:bg-gray-900/40 transition-all ${
                        selectedLog?.id === l.id ? 'bg-gray-50 dark:bg-gray-900 font-bold' : ''
                      }`}
                    >
                      <td className="px-3 py-2 text-[10px] font-mono flex items-center gap-1.5">
                        {l.status === 'success' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                        )}
                        <span className={`px-1.5 py-0.5 rounded font-bold ${
                          l.statusCode >= 200 && l.statusCode < 300 
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' 
                            : 'bg-red-50 text-red-600 dark:bg-red-950/20'
                        }`}>
                          {l.statusCode}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-gray-500 font-mono text-[9px] whitespace-nowrap">{l.timestamp}</td>
                      <td className="px-3 py-2 text-gray-800 dark:text-gray-200">
                        <div className="font-semibold truncate max-w-[150px]">{l.endpointName}</div>
                        <div className="text-[8px] text-[#FF6B00] font-mono italic">{l.providerType}</div>
                      </td>
                      <td className="px-3 py-2"><span className="font-mono text-gray-500 text-[10px]">{l.event}</span></td>
                      <td className="px-3 py-2 text-right text-gray-400 text-[9px] font-mono">{l.responseTimeMs}ms</td>
                    </tr>
                  ))}

                  {filteredLogs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-3 py-10 text-center text-gray-400 italic text-[11px]">
                        No matching delivery traces registered. Use the simulator panel to trigger dynamic hooks!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* INSPECTOR ZONE */}
          {selectedLog && (
            <div className="bg-[#0B0D13] text-[#4ADE80] p-4 rounded-2xl font-mono text-[10px] space-y-3 border border-gray-900">
              <div className="flex items-center justify-between border-b border-gray-900 pb-2 text-gray-400">
                <span className="font-bold flex items-center gap-1.5">
                  <FileJson className="w-4 h-4 text-[#FF6B00]" />
                  <span>PAYLOAD INSPECTOR :: {selectedLog.id}</span>
                </span>
                <span className="text-[9px]">{selectedLog.timestamp}</span>
              </div>

              {selectedLog.errorMessage && (
                <div className="bg-red-950/40 text-red-400 p-2.5 rounded-xl border border-red-900/30 flex items-start gap-1.5 font-sans leading-relaxed">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
                  <div>
                    <strong className="block font-bold">Intake Process Exception:</strong>
                    <span>{selectedLog.errorMessage}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-gray-500 text-[8px] font-bold block uppercase tracking-wider">HTTP Signature Verification Headers:</span>
                  <pre className="bg-gray-900/40 p-2 rounded-xl border border-gray-900/50 text-gray-300 overflow-x-auto max-h-36 leading-relaxed text-[9px]">
                    {selectedLog.headers}
                  </pre>
                </div>
                <div className="space-y-1">
                  <span className="text-gray-500 text-[8px] font-bold block uppercase tracking-wider">Delivered JSON Payload:</span>
                  <pre className="bg-gray-900/40 p-2 rounded-xl border border-gray-900/50 text-emerald-300 overflow-x-auto max-h-36 leading-relaxed text-[9px]">
                    {selectedLog.payload}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* WEBHOOK REGISTER / EDIT FORM MODAL */}
      {showFormModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-950 rounded-3xl border border-gray-150 dark:border-gray-800 p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-start border-b border-gray-100 dark:border-gray-900 pb-3">
              <div>
                <h3 className="font-display font-extrabold text-sm text-gray-900 dark:text-white">
                  {modalMode === 'create' ? 'Onboard Webhook Endpoint' : 'Edit Webhook Endpoint Configuration'}
                </h3>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  {modalMode === 'create' 
                    ? 'Define a new secure payload target route for receiving real-time partner event notifications.'
                    : 'Modify parameters, subscribed events, and secret key verifications for this webhook receiver.'}
                </p>
              </div>
              <button 
                onClick={() => setShowFormModal(false)}
                className="text-gray-400 hover:text-gray-600 font-extrabold text-xs cursor-pointer select-none"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEndpoint} className="space-y-4 text-xs">
              {/* Receiver Name & Provider Type Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Receiver Endpoint Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alibaba Warehouse Intake"
                    value={epName}
                    onChange={(e) => setEpName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-950 dark:text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Marketplace Provider Type</label>
                  <select
                    value={epProviderType}
                    onChange={(e) => setEpProviderType(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-950 dark:text-white focus:outline-none"
                  >
                    <option value="Alibaba">Alibaba International</option>
                    <option value="AliExpress">AliExpress Wholesalers</option>
                    <option value="CJ Dropshipping">CJ Dropshipping Electronics</option>
                    <option value="Spocket">Spocket Premium Europe/US</option>
                    <option value="Local Ghanaian">Local Ghanaian Distributor</option>
                    <option value="Custom">Custom Core API Partner</option>
                  </select>
                </div>
              </div>

              {/* Endpoint URL */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-350">Fulfillment Target URL *</label>
                <input
                  type="url"
                  required
                  placeholder="https://your-domain.gcp.run/api/webhooks/intake-handler"
                  value={epUrl}
                  onChange={(e) => setEpUrl(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-950 dark:text-white font-mono text-[11px] focus:outline-none"
                />
                <span className="text-[9px] text-gray-400 block mt-0.5">The secure full SSL path on our local server that accepts incoming POST payloads from partner integrations.</span>
              </div>

              {/* Secret Key Input with Auto-Generate Trigger */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-350 flex justify-between items-center">
                  <span>HMAC Verification Secret Key *</span>
                  <button 
                    type="button" 
                    onClick={generateSecret}
                    className="text-[#FF6B00] hover:underline font-bold text-[10px] flex items-center gap-0.5"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Auto-Generate Key</span>
                  </button>
                </label>
                <input
                  type="text"
                  required
                  placeholder="whsec_..."
                  value={epSecret}
                  onChange={(e) => setEpSecret(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-950 dark:text-white font-mono text-[11px] focus:outline-none"
                />
              </div>

              {/* Event subscriptions checkboxes */}
              <div className="space-y-2">
                <label className="font-bold text-gray-700 dark:text-gray-350 block">Subscribe to Event Node Feeds:</label>
                <div className="grid grid-cols-2 gap-2 bg-gray-50 dark:bg-gray-900/50 p-3 rounded-2xl border border-gray-150 dark:border-gray-850">
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-750 dark:text-gray-350 select-none">
                    <input 
                      type="checkbox" 
                      checked={epEvents.includes('product.updated')}
                      onChange={() => handleToggleEvent('product.updated')}
                      className="rounded text-[#FF6B00] border-gray-300 focus:ring-[#FF6B00]" 
                    />
                    <span>product.updated</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-750 dark:text-gray-350 select-none">
                    <input 
                      type="checkbox" 
                      checked={epEvents.includes('inventory.low')}
                      onChange={() => handleToggleEvent('inventory.low')}
                      className="rounded text-[#FF6B00] border-gray-300 focus:ring-[#FF6B00]" 
                    />
                    <span>inventory.low</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-750 dark:text-gray-350 select-none">
                    <input 
                      type="checkbox" 
                      checked={epEvents.includes('order.created')}
                      onChange={() => handleToggleEvent('order.created')}
                      className="rounded text-[#FF6B00] border-gray-300 focus:ring-[#FF6B00]" 
                    />
                    <span>order.created</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-750 dark:text-gray-350 select-none">
                    <input 
                      type="checkbox" 
                      checked={epEvents.includes('shipment.status_updated')}
                      onChange={() => handleToggleEvent('shipment.status_updated')}
                      className="rounded text-[#FF6B00] border-gray-300 focus:ring-[#FF6B00]" 
                    />
                    <span>shipment.status_updated</span>
                  </label>
                </div>
              </div>

              {/* Status Selector */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-350">Default Endpoint Status</label>
                <select
                  value={epStatus}
                  onChange={(e) => setEpStatus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-950 dark:text-white focus:outline-none"
                >
                  <option value="Active">Active (Intakes incoming traffic)</option>
                  <option value="Paused">Paused (Drops incoming payloads with 403 Forbidden)</option>
                </select>
              </div>

              {/* Form buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-900">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-900 text-gray-700 dark:text-gray-300 rounded-xl transition-all font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#FF6B00] hover:bg-[#E05E00] text-white rounded-xl font-bold shadow-md transition-all cursor-pointer"
                >
                  {modalMode === 'create' ? 'Create Receiver' : 'Save Modifications'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
