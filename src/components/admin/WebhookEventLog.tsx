import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  motion, 
  AnimatePresence 
} from 'motion/react';
import { 
  Globe, 
  Play, 
  Pause, 
  Search, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Copy, 
  Check, 
  RefreshCw, 
  SlidersHorizontal, 
  Terminal, 
  Cpu, 
  Send, 
  Trash2, 
  ChevronRight, 
  Clock, 
  Database,
  ArrowUpRight,
  Filter,
  Eye,
  Settings,
  Radio
} from 'lucide-react';

export interface WebhookLog {
  id: string;
  timestamp: string;
  providerType: 'Alibaba' | 'CJ Dropshipping' | 'Spocket' | 'Local Ghanaian' | 'Amazon UK' | 'Paystack' | 'DHL Express';
  endpointName: string;
  event: 'order.created' | 'product.updated' | 'inventory.low' | 'shipment.status_updated' | 'payment.disputed' | 'refund.processed';
  url: string;
  status: 'success' | 'failed';
  statusCode: number;
  responseTimeMs: number;
  payload: string;
  headers: string;
  errorMessage?: string;
}

// Pre-defined template logs for initialization and simulation
const INITIAL_LOGS: WebhookLog[] = [
  {
    id: 'wh-log-101',
    timestamp: '2026-07-12 11:15:42',
    providerType: 'Alibaba',
    endpointName: 'Alibaba Bulk SKU Synchronization',
    event: 'product.updated',
    url: 'https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/alibaba-inventory',
    status: 'success',
    statusCode: 200,
    responseTimeMs: 124,
    headers: JSON.stringify({
      "host": "ais-dev.run.app",
      "user-agent": "Alibaba-BulkGateway/v4.2",
      "content-type": "application/json",
      "x-alibaba-signature": "sha256=9b7f58a7e2b144e3f9a72b0c9df8a3c",
      "x-request-id": "req-ali-9921a"
    }, null, 2),
    payload: JSON.stringify({
      event: "product.updated",
      timestamp: "2026-07-12T11:15:41Z",
      data: {
        sku: "HP-OMEN-16-I9-1TB",
        name: "HP Omen 16 RTX 4070 (Supplier SKU-99)",
        wholesale_price_usd: 1150,
        qty_available: 48,
        restock_lead_time_days: 7
      }
    }, null, 2)
  },
  {
    id: 'wh-log-102',
    timestamp: '2026-07-12 11:02:18',
    providerType: 'CJ Dropshipping',
    endpointName: 'CJ Dropship Auto-Fullfillment',
    event: 'order.created',
    url: 'https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/cj-fulfillment',
    status: 'success',
    statusCode: 201,
    responseTimeMs: 245,
    headers: JSON.stringify({
      "host": "ais-dev.run.app",
      "user-agent": "CJdropshipping-Robot/2.0",
      "content-type": "application/json",
      "x-cj-hmac-sha1": "7e3a2b405f69cddae9b81f",
      "x-request-id": "req-cj-29188"
    }, null, 2),
    payload: JSON.stringify({
      event: "order.created",
      timestamp: "2026-07-12T11:02:15Z",
      data: {
        partner_order_id: "CJ-ORD-2026-94021",
        items: [
          { sku: "LOGI-GPRO-WIRELESS", qty: 3, cost_unit_usd: 54.00 }
        ],
        shipping_method: "DHL Packet",
        destination_country: "Ghana",
        recipient_city: "Accra"
      }
    }, null, 2)
  },
  {
    id: 'wh-log-103',
    timestamp: '2026-07-12 10:45:00',
    providerType: 'Local Ghanaian',
    endpointName: 'Kofi Dispatch Cargo Listener',
    event: 'shipment.status_updated',
    url: 'https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/kofi-dispatch',
    status: 'failed',
    statusCode: 500,
    responseTimeMs: 1420,
    errorMessage: 'Database connection pool timed out while parsing raw GPS coordinates in Accra Central.',
    headers: JSON.stringify({
      "host": "ais-dev.run.app",
      "user-agent": "Ghana-KofiDispatchDaemon/v1.5",
      "content-type": "application/json",
      "authorization": "Bearer kofisec_942810a9f3b7c8d9e0",
      "x-request-id": "req-kofi-00921"
    }, null, 2),
    payload: JSON.stringify({
      event: "shipment.status_updated",
      timestamp: "2026-07-12T10:44:58Z",
      data: {
        tracking_ref: "KD-ACCRA-9021",
        courier_id: "RIDER-MOMO-21",
        current_coordinates: { latitude: 5.6037, longitude: -0.187 },
        milestone: "TRANSIT_DELAY",
        delay_reason: "Heavy traffic on Circle Outer Ring"
      }
    }, null, 2)
  },
  {
    id: 'wh-log-104',
    timestamp: '2026-07-12 09:30:12',
    providerType: 'Paystack',
    endpointName: 'Paystack Checkout Callback',
    event: 'payment.disputed',
    url: 'https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/paystack-dispute',
    status: 'failed',
    statusCode: 400,
    responseTimeMs: 98,
    errorMessage: 'Verification signature header "x-paystack-signature" mismatch. Request payload rejected as potentially spoofed.',
    headers: JSON.stringify({
      "host": "ais-dev.run.app",
      "user-agent": "Paystack-Hookshot/v3",
      "content-type": "application/json",
      "x-paystack-signature": "bad_signature_hash_override_999a0c71bd",
      "x-request-id": "req-pay-88214"
    }, null, 2),
    payload: JSON.stringify({
      event: "charge.disputed",
      timestamp: "2026-07-12T09:30:10Z",
      data: {
        transaction_reference: "PSTK-ACCRA-883902",
        disputed_amount_pesewas: 450000,
        currency: "GHS",
        dispute_reason: "Product not received",
        customer_email: "disgusted_buyer@gmail.com"
      }
    }, null, 2)
  },
  {
    id: 'wh-log-105',
    timestamp: '2026-07-11 18:40:22',
    providerType: 'Spocket',
    endpointName: 'Spocket USA Dropship Catalog',
    event: 'inventory.low',
    url: 'https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/spocket-catalog',
    status: 'success',
    statusCode: 200,
    responseTimeMs: 185,
    headers: JSON.stringify({
      "host": "ais-dev.run.app",
      "user-agent": "Spocket-Fetcher/1.8",
      "content-type": "application/json",
      "x-spocket-token": "whsec_SpocketPro_8832a",
      "x-request-id": "req-spo-77312"
    }, null, 2),
    payload: JSON.stringify({
      event: "inventory.low",
      timestamp: "2026-07-11T18:40:20Z",
      data: {
        sku: "SPO-SAMSUNG-ODYSSEY-G9",
        current_warehouse_stock: 3,
        threshold_alert: 5,
        reorder_suggested_qty: 15,
        supplier_wholesale_cost_usd: 890.00
      }
    }, null, 2)
  }
];

// Realistic product names and SKUs for simulation data
const SIM_PRODUCTS = [
  { sku: "ASUS-ROG-ALLY-X", name: "Asus ROG Ally X Handheld Console", price: 6800 },
  { sku: "SONY-WH1000XM5", name: "Sony WH-1000XM5 ANC Headsets", price: 3200 },
  { sku: "IPHONE-15PRO-256", name: "Apple iPhone 15 Pro Max 256GB", price: 12500 },
  { sku: "SAMSUNG-S24ULTRA", name: "Samsung Galaxy S24 Ultra Slate", price: 11900 },
  { sku: "LOGI-MX-MASTER3S", name: "Logitech MX Master 3S Gray Mouse", price: 950 },
  { sku: "BOE-MONITOR-34C", name: "BOE 34-inch Curved UltraWide 165Hz", price: 4200 }
];

export default function WebhookEventLog() {
  // --- Persistent & In-Memory Logs States ---
  const [logs, setLogs] = useState<WebhookLog[]>(() => {
    const saved = localStorage.getItem('swiftcom_webhook_logs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_LOGS;
      }
    }
    return INITIAL_LOGS;
  });

  const [selectedLog, setSelectedLog] = useState<WebhookLog | null>(() => {
    return logs.length > 0 ? logs[0] : null;
  });

  // --- Real-time Streaming Ticker ---
  const [isLive, setIsLive] = useState<boolean>(true);
  const liveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // --- Search & Filters ---
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | '2xx' | '4xx' | '5xx'>('all');
  const [partnerFilter, setPartnerFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'payload' | 'headers' | 'troubleshoot'>('payload');

  // --- State for Copy Statuses ---
  const [copiedType, setCopiedType] = useState<'payload' | 'headers' | 'url' | null>(null);

  // --- Simulator Overlay ---
  const [showSimulator, setShowSimulator] = useState(false);
  const [simProvider, setSimProvider] = useState<WebhookLog['providerType']>('Alibaba');
  const [simEvent, setSimEvent] = useState<WebhookLog['event']>('order.created');
  const [simStatus, setSimStatus] = useState<number>(200);
  const [simCustomPayload, setSimCustomPayload] = useState('');
  const [simCustomError, setSimCustomError] = useState('');
  const [isInjecting, setIsInjecting] = useState(false);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('swiftcom_webhook_logs', JSON.stringify(logs));
  }, [logs]);

  // Handle selectedLog fallback when logs change/clear
  useEffect(() => {
    if (logs.length > 0) {
      if (!selectedLog || !logs.some(l => l.id === selectedLog.id)) {
        setSelectedLog(logs[0]);
      }
    } else {
      setSelectedLog(null);
    }
  }, [logs, selectedLog]);

  // --- Automated Real-time Stream Generator ---
  useEffect(() => {
    if (isLive) {
      liveTimerRef.current = setInterval(() => {
        generateRandomWebhookEvent();
      }, 7000); // Trigger a realistic partner event every 7 seconds
    } else {
      if (liveTimerRef.current) {
        clearInterval(liveTimerRef.current);
      }
    }

    return () => {
      if (liveTimerRef.current) {
        clearInterval(liveTimerRef.current);
      }
    };
  }, [isLive, logs]);

  // Function to dynamically trigger/generate real-time events
  const generateRandomWebhookEvent = (customConfig?: {
    provider: WebhookLog['providerType'];
    event: WebhookLog['event'];
    statusCode: number;
    payload?: string;
    errorMessage?: string;
  }) => {
    // Providers & Events
    const providers: WebhookLog['providerType'][] = ['Alibaba', 'CJ Dropshipping', 'Spocket', 'Local Ghanaian', 'Amazon UK', 'Paystack', 'DHL Express'];
    const events: WebhookLog['event'][] = ['order.created', 'product.updated', 'inventory.low', 'shipment.status_updated', 'payment.disputed', 'refund.processed'];

    const chosenProvider = customConfig?.provider || providers[Math.floor(Math.random() * providers.length)];
    const chosenEvent = customConfig?.event || events[Math.floor(Math.random() * events.length)];
    const randCode = customConfig?.statusCode ?? (Math.random() > 0.85 ? (Math.random() > 0.5 ? 500 : 401) : 200);

    const isSuccess = randCode >= 200 && randCode < 300;
    const randomProduct = SIM_PRODUCTS[Math.floor(Math.random() * SIM_PRODUCTS.length)];
    const randomQty = Math.floor(1 + Math.random() * 12);
    const latency = Math.floor(45 + Math.random() * (isSuccess ? 220 : 1500));

    // Endpoint mapping
    let endpoint = 'Global Delivery Intake';
    let urlPath = 'global-intake';
    if (chosenProvider === 'Alibaba') { endpoint = 'Alibaba Catalog Syncer'; urlPath = 'alibaba-inventory'; }
    if (chosenProvider === 'CJ Dropshipping') { endpoint = 'CJ Dropship Auto-Fulfillment'; urlPath = 'cj-fulfillment'; }
    if (chosenProvider === 'Spocket') { endpoint = 'Spocket Dropship Controller'; urlPath = 'spocket-catalog'; }
    if (chosenProvider === 'Local Ghanaian') { endpoint = 'Kofi Dispatch Courier Listener'; urlPath = 'kofi-dispatch'; }
    if (chosenProvider === 'Paystack') { endpoint = 'Paystack Callback Gateway'; urlPath = 'paystack-dispute'; }
    if (chosenProvider === 'Amazon UK') { endpoint = 'Amazon Bulk Store Exchanger'; urlPath = 'amazon-ex'; }
    if (chosenProvider === 'DHL Express') { endpoint = 'DHL Global Parcel Tracker'; urlPath = 'dhl-packet'; }

    // Errors bank
    const errorsMap: Record<number, string> = {
      400: 'Malformed JSON payload structure. Required parameter "sku" is missing.',
      401: 'Access Denied: Webhook token verification "x-signature-hmac-sha256" is stale or unauthorized.',
      404: 'API Router Lookup Failed: Webhook receiver endpoint for partner no longer active.',
      500: 'Internal System Error: Node.js transaction process crashed. Pool database connection exceeded.',
      504: 'Upstream Timeout: Partner socket was closed prior to response packet buffer flush.'
    };

    const targetUrl = `https://ais-dev-b6f5td6i46o473pus5qrsu-543563577698.europe-west2.run.app/api/webhooks/${urlPath}`;

    // Payload Builder
    let generatedPayload = '';
    if (customConfig?.payload) {
      generatedPayload = customConfig.payload;
    } else {
      if (chosenEvent === 'product.updated') {
        generatedPayload = JSON.stringify({
          event: chosenEvent,
          timestamp: new Date().toISOString(),
          provider: chosenProvider,
          data: {
            sku: randomProduct.sku,
            name: randomProduct.name,
            previous_wholesale_usd: Math.round(randomProduct.price * 0.08),
            current_wholesale_usd: Math.round(randomProduct.price * 0.078),
            qty_available: Math.floor(10 + Math.random() * 140),
            updated_fields: ["qty_available", "current_wholesale_usd"]
          }
        }, null, 2);
      } else if (chosenEvent === 'order.created') {
        generatedPayload = JSON.stringify({
          event: chosenEvent,
          timestamp: new Date().toISOString(),
          provider: chosenProvider,
          data: {
            purchase_order_id: `PO-${chosenProvider.toUpperCase().substring(0, 3)}-${Math.floor(10000 + Math.random() * 90000)}`,
            items: [
              { sku: randomProduct.sku, quantity: randomQty, client_rate_ghs: randomProduct.price }
            ],
            vat_percentage: 15.0,
            billing_entity: "SwiftCom West Africa Ltd",
            delivery_address: "Adabraka Storehouse No 4, Accra, Ghana"
          }
        }, null, 2);
      } else if (chosenEvent === 'inventory.low') {
        generatedPayload = JSON.stringify({
          event: chosenEvent,
          timestamp: new Date().toISOString(),
          provider: chosenProvider,
          data: {
            sku: randomProduct.sku,
            product_title: randomProduct.name,
            current_local_balance: Math.floor(1 + Math.random() * 4),
            safety_limit_trigger: 5,
            auto_purchase_order_placed: true,
            supplier_notified: `${chosenProvider} Dispatch Desk`
          }
        }, null, 2);
      } else if (chosenEvent === 'shipment.status_updated') {
        generatedPayload = JSON.stringify({
          event: chosenEvent,
          timestamp: new Date().toISOString(),
          provider: chosenProvider,
          data: {
            air_waybill_number: `AWB-${Math.floor(100000000 + Math.random() * 900000000)}`,
            status: "IN_TRANSIT",
            current_checkpoint: "Kotoka International Airport Cargo Depot, Accra",
            carrier_notes: "Cleared custom inspection routing successfully.",
            updated_by_operator_id: "DHL-ACC-992"
          }
        }, null, 2);
      } else if (chosenEvent === 'payment.disputed') {
        generatedPayload = JSON.stringify({
          event: chosenEvent,
          timestamp: new Date().toISOString(),
          provider: chosenProvider,
          data: {
            reference: `REF-${Math.floor(200000 + Math.random() * 800000)}`,
            original_amount: randomProduct.price,
            currency: "GHS",
            disputed_by: "Customer Cardholder",
            card_type: "Visa Premium Classic",
            action_required: "Submit delivery receipt or sign-off certificate within 48 hours."
          }
        }, null, 2);
      } else {
        generatedPayload = JSON.stringify({
          event: chosenEvent,
          timestamp: new Date().toISOString(),
          provider: chosenProvider,
          data: {
            rma_ticket_ref: `RMA-${Math.floor(1000 + Math.random() * 8999)}`,
            item_sku: randomProduct.sku,
            fault_report: "Power failure on main circuit board",
            resolution: "REPLACE_WITH_NEW_UNIT",
            replacement_shipped_via: "Kofi Dispatch Accra"
          }
        }, null, 2);
      }
    }

    // Headers generator
    const generatedHeaders = JSON.stringify({
      "host": "ais-dev.run.app",
      "user-agent": `${chosenProvider}-WebhookManager/v5.1.2`,
      "content-type": "application/json",
      "accept": "application/json",
      "x-signature-hmac-sha256": Math.random().toString(16).substring(2, 34) + "af6",
      "x-request-id": `req_${Math.random().toString(36).substring(2, 12)}`
    }, null, 2);

    const newLog: WebhookLog = {
      id: `wh-log-${Date.now().toString().substring(7)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      providerType: chosenProvider,
      endpointName: endpoint,
      event: chosenEvent,
      url: targetUrl,
      status: isSuccess ? 'success' : 'failed',
      statusCode: randCode,
      responseTimeMs: latency,
      payload: generatedPayload,
      headers: generatedHeaders,
      errorMessage: isSuccess ? undefined : (customConfig?.errorMessage || errorsMap[randCode] || 'Gateway Connection Timed Out')
    };

    setLogs(prev => [newLog, ...prev.slice(0, 99)]); // Keep up to 100 logs in memory
  };

  // --- Manual Simulation Injection ---
  const handleSimulateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsInjecting(true);

    setTimeout(() => {
      generateRandomWebhookEvent({
        provider: simProvider,
        event: simEvent,
        statusCode: simStatus,
        payload: simCustomPayload.trim() ? simCustomPayload : undefined,
        errorMessage: simCustomError.trim() ? simCustomError : undefined
      });

      setIsInjecting(false);
      setShowSimulator(false);
      setSimCustomPayload('');
      setSimCustomError('');
    }, 600);
  };

  // --- Replay Webhook Payload ---
  const handleReplayLog = (log: WebhookLog) => {
    const replayId = `wh-log-${Date.now().toString().substring(7)}`;
    const newLog: WebhookLog = {
      ...log,
      id: replayId,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      endpointName: `${log.endpointName} [REPLAYED]`,
      responseTimeMs: Math.floor(log.responseTimeMs * 0.95)
    };

    setLogs(prev => [newLog, ...prev]);
    alert(`⚡ Webhook delivery simulated again! Replayed event "${log.event}" with same payload data successfully.`);
  };

  // --- Copy Clipboard ---
  const handleCopyText = (text: string, type: 'payload' | 'headers' | 'url') => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  // --- Clear Log History ---
  const handleClearLogs = () => {
    if (confirm('Are you sure you want to purge the current Webhook Event Log history? This will clear all recorded packet deliveries.')) {
      setLogs([]);
    }
  };

  // --- Metrics Computations ---
  const metrics = useMemo(() => {
    const total = logs.length;
    if (total === 0) {
      return { total: 0, successRate: 100, failedCount: 0, avgLatency: 0, activeErrors: 0 };
    }
    const successCount = logs.filter(l => l.status === 'success').length;
    const failedCount = total - successCount;
    const successRate = Math.round((successCount / total) * 100);
    const avgLatency = Math.round(logs.reduce((sum, l) => sum + l.responseTimeMs, 0) / total);
    
    // Extract unique events experiencing error states recently
    const activeErrors = logs.filter(l => l.status === 'failed' && l.statusCode >= 500).length;

    return { total, successRate, failedCount, avgLatency, activeErrors };
  }, [logs]);

  // --- Filtering & Sorting Operations ---
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      // 1. Text Search matches
      const searchLower = search.toLowerCase();
      const matchesSearch = !search || 
        log.id.toLowerCase().includes(searchLower) ||
        log.endpointName.toLowerCase().includes(searchLower) ||
        log.event.toLowerCase().includes(searchLower) ||
        log.payload.toLowerCase().includes(searchLower) ||
        (log.errorMessage && log.errorMessage.toLowerCase().includes(searchLower));

      // 2. HTTP Status Filter matches
      let matchesStatus = true;
      if (statusFilter === '2xx') {
        matchesStatus = log.statusCode >= 200 && log.statusCode < 300;
      } else if (statusFilter === '4xx') {
        matchesStatus = log.statusCode >= 400 && log.statusCode < 500;
      } else if (statusFilter === '5xx') {
        matchesStatus = log.statusCode >= 500;
      }

      // 3. Partner / Provider Filter matches
      const matchesPartner = partnerFilter === 'all' || log.providerType === partnerFilter;

      return matchesSearch && matchesStatus && matchesPartner;
    });
  }, [logs, search, statusFilter, partnerFilter]);

  // Find latest failure log to highlight
  const latestFailure = useMemo(() => {
    return logs.find(l => l.status === 'failed');
  }, [logs]);

  return (
    <div className="space-y-6 text-xs text-gray-900 dark:text-gray-100 font-sans antialiased animate-in fade-in duration-300">
      
      {/* 1. COMPONENT TITLE BANNER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-gray-950 px-6 py-5 rounded-3xl border border-gray-100 dark:border-gray-900 shadow-xs">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-orange-500/10 text-[#FF6B00] px-2.5 py-1 rounded-full flex items-center gap-1.5 w-fit">
            <Radio className="w-3 h-3 animate-pulse text-[#FF6B00]" />
            REAL-TIME INTEL PACKET SNIFFER
          </span>
          <h3 className="font-display font-extrabold text-base text-gray-950 dark:text-white mt-1.5 flex items-center gap-2">
            <span>Marketplace Webhook Event Log</span>
            <span className={`w-2.5 h-2.5 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
          </h3>
          <p className="text-[11px] text-gray-500 max-w-2xl mt-0.5">
            Trace real-time catalog changes, wholesale order placements, and shipment callbacks from global marketplace systems. Inspect payload nodes, request headers, and verify security signatures.
          </p>
        </div>

        {/* CONTROLS BAR */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Live Status Button Toggle */}
          <button
            onClick={() => setIsLive(!isLive)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold font-mono transition-all select-none cursor-pointer border ${
              isLive 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
                : 'bg-gray-100 border-gray-200 text-gray-500 dark:bg-gray-900 dark:border-gray-800'
            }`}
          >
            {isLive ? (
              <>
                <Pause className="w-3.5 h-3.5 shrink-0" />
                <span>LIVE FEED ACTIVE</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 shrink-0" />
                <span>FEED PAUSED</span>
              </>
            )}
          </button>

          {/* Trigger Simulation */}
          <button
            onClick={() => setShowSimulator(true)}
            className="flex items-center gap-1 bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Simulate Payload</span>
          </button>

          {/* Clear Logs Button */}
          <button
            onClick={handleClearLogs}
            disabled={logs.length === 0}
            className="p-2 bg-gray-50 dark:bg-gray-900 hover:bg-red-50 hover:text-red-500 hover:border-red-100 dark:hover:bg-red-950/20 border border-gray-150 dark:border-gray-850 rounded-xl transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-gray-400"
            title="Clear Log Stream History"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. METRICS OVERVIEW CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Captured */}
        <div className="bg-white dark:bg-gray-950 p-4 rounded-3xl border border-gray-100 dark:border-gray-900 flex flex-col justify-between">
          <span className="text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-[#FF6B00]" />
            TOTAL INTAKE LOGS
          </span>
          <div className="mt-2.5">
            <span className="text-xl sm:text-2xl font-display font-black text-gray-950 dark:text-white">
              {metrics.total}
            </span>
            <p className="text-[10px] text-gray-400 mt-0.5">Retained in browser pool</p>
          </div>
        </div>

        {/* Success Rate */}
        <div className="bg-white dark:bg-gray-950 p-4 rounded-3xl border border-gray-100 dark:border-gray-900 flex flex-col justify-between">
          <span className="text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            SUCCESS DELIVERY RATE
          </span>
          <div className="mt-2.5">
            <span className={`text-xl sm:text-2xl font-display font-black ${
              metrics.successRate >= 90 ? 'text-emerald-500' : 'text-amber-500'
            }`}>
              {metrics.successRate}%
            </span>
            <div className="w-full bg-gray-100 dark:bg-gray-900 h-1 rounded-full mt-1.5 overflow-hidden">
              <div 
                className="bg-emerald-500 h-1 transition-all duration-500" 
                style={{ width: `${metrics.successRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* Average Latency */}
        <div className="bg-white dark:bg-gray-950 p-4 rounded-3xl border border-gray-100 dark:border-gray-900 flex flex-col justify-between">
          <span className="text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blue-500" />
            MEAN PROCESS LATENCY
          </span>
          <div className="mt-2.5">
            <span className="text-xl sm:text-2xl font-display font-black text-gray-950 dark:text-white font-mono">
              {metrics.avgLatency} <span className="text-xs font-normal text-gray-400">ms</span>
            </span>
            <p className="text-[10px] text-gray-400 mt-0.5">Endpoint routing + parsing</p>
          </div>
        </div>

        {/* Failed Deliveries */}
        <div className="bg-white dark:bg-gray-950 p-4 rounded-3xl border border-gray-100 dark:border-gray-900 flex flex-col justify-between">
          <span className="text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <XCircle className="w-3.5 h-3.5 text-red-500" />
            CRITICAL OUTAGES (5xx)
          </span>
          <div className="mt-2.5">
            <span className={`text-xl sm:text-2xl font-display font-black ${
              metrics.activeErrors > 0 ? 'text-red-500' : 'text-gray-950 dark:text-white'
            }`}>
              {metrics.activeErrors}
            </span>
            <p className="text-[10px] text-gray-400 mt-0.5">Server database errors</p>
          </div>
        </div>
      </div>

      {/* 3. TROUBLESHOOTING / CRITICAL FAILURE WARNING BANNER */}
      {latestFailure && (
        <div className="bg-red-50 dark:bg-red-950/10 border border-red-150 dark:border-red-900/30 p-3 rounded-2xl flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-2.5">
            <div className="p-1 rounded-lg bg-red-100 dark:bg-red-900/20 text-red-500 shrink-0">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-red-800 dark:text-red-400">
                Diagnostic Alert: Incoming payload to <span className="underline font-mono">{latestFailure.endpointName}</span> failed with HTTP {latestFailure.statusCode}
              </p>
              <p className="text-gray-500 mt-0.5 max-w-4xl truncate">
                Error Details: <span className="italic font-mono text-gray-600 dark:text-gray-400 font-medium">"{latestFailure.errorMessage}"</span>
              </p>
            </div>
          </div>
          <button 
            onClick={() => {
              setSelectedLog(latestFailure);
              setActiveTab('troubleshoot');
            }} 
            className="text-red-600 dark:text-red-400 font-bold hover:underline shrink-0 flex items-center gap-0.5"
          >
            <span>Debug Log</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4. SPLIT TERMINAL WORKSPACE */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: EVENTS PACKET FEED */}
        <div className="xl:col-span-7 bg-white dark:bg-gray-950 rounded-3xl border border-gray-100 dark:border-gray-900 p-5 shadow-xs space-y-4">
          
          {/* SEARCH & FILTERS CONTROLS */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by event, SKU, payload nodes, errors..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:border-[#FF6B00] transition-colors"
              />
            </div>

            {/* Filter Status */}
            <div className="flex items-center gap-1.5">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-2.5 py-2 rounded-xl border border-gray-200 dark:border-gray-850 bg-white dark:bg-gray-900 text-[11px] font-bold text-gray-700 dark:text-gray-200 cursor-pointer"
              >
                <option value="all">All Codes</option>
                <option value="2xx">Success (2xx)</option>
                <option value="4xx">Client Err (4xx)</option>
                <option value="5xx">Server Err (5xx)</option>
              </select>

              {/* Filter Provider */}
              <select
                value={partnerFilter}
                onChange={(e) => setPartnerFilter(e.target.value)}
                className="px-2.5 py-2 rounded-xl border border-gray-200 dark:border-gray-850 bg-white dark:bg-gray-900 text-[11px] font-bold text-gray-700 dark:text-gray-200 cursor-pointer"
              >
                <option value="all">All Partners</option>
                <option value="Alibaba">Alibaba</option>
                <option value="CJ Dropshipping">CJ Dropship</option>
                <option value="Spocket">Spocket</option>
                <option value="Local Ghanaian">Ghana local</option>
                <option value="Amazon UK">Amazon UK</option>
                <option value="Paystack">Paystack</option>
                <option value="DHL Express">DHL Express</option>
              </select>
            </div>
          </div>

          {/* TABLE OR SCROLL FEED CONTAINER */}
          <div className="border border-gray-100 dark:border-gray-900 rounded-2xl overflow-hidden max-h-[550px] overflow-y-auto">
            <table className="w-full text-left text-xs table-fixed">
              <thead className="bg-gray-50/80 dark:bg-gray-900/80 text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 dark:border-gray-900">
                <tr>
                  <th className="px-4 py-3 w-[100px]">HTTP STATUS</th>
                  <th className="px-4 py-3 w-[120px]">TIMESTAMP</th>
                  <th className="px-4 py-3">PARTNER / ACTION</th>
                  <th className="px-4 py-3 w-[80px] text-right">LATENCY</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-900 font-sans">
                <AnimatePresence initial={false}>
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center py-16 text-gray-400 italic">
                        No recorded webhooks matching current query criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map(log => {
                      const isSuccess = log.status === 'success';
                      const isSelected = selectedLog?.id === log.id;
                      
                      return (
                        <motion.tr
                          key={log.id}
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          onClick={() => setSelectedLog(log)}
                          className={`cursor-pointer transition-all hover:bg-gray-50/50 dark:hover:bg-gray-900/30 ${
                            isSelected ? 'bg-[#FF6B00]/5 dark:bg-[#FF6B00]/10 font-bold border-l-2 border-[#FF6B00]' : ''
                          }`}
                        >
                          {/* HTTP status code badge */}
                          <td className="px-4 py-3 font-mono">
                            <div className="flex items-center gap-1.5">
                              {isSuccess ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              ) : (
                                <XCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                              )}
                              <span className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                                log.statusCode >= 200 && log.statusCode < 300
                                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                                  : log.statusCode >= 500
                                  ? 'bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400'
                                  : 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400'
                              }`}>
                                {log.statusCode}
                              </span>
                            </div>
                          </td>

                          {/* Time logged */}
                          <td className="px-4 py-3 text-gray-400 dark:text-gray-500 font-mono text-[10px] whitespace-nowrap">
                            {log.timestamp.split(' ')[1] || log.timestamp}
                          </td>

                          {/* Endpoint / Event Action */}
                          <td className="px-4 py-3 truncate">
                            <div className="text-gray-950 dark:text-white font-bold flex items-center gap-1">
                              <span>{log.providerType}</span>
                              <span className="text-[10px] text-gray-400 font-normal">({log.endpointName.split(' ')[0]})</span>
                            </div>
                            <div className="text-[10px] font-mono text-[#FF6B00] mt-0.5">
                              {log.event}
                            </div>
                          </td>

                          {/* Latency */}
                          <td className="px-4 py-3 text-right text-gray-400 font-mono text-[10px]">
                            {log.responseTimeMs}ms
                          </td>
                        </motion.tr>
                      );
                    })
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* TOTAL INDICATOR */}
          <div className="flex justify-between text-[10px] font-mono text-gray-400">
            <span>Showing {filteredLogs.length} of {logs.length} logged webhook packets</span>
            <span>Local Time: 11:30:00 GHS</span>
          </div>

        </div>

        {/* RIGHT COLUMN: DEVELOPER INSPECTION WINDOW (IDE-STYLED DARK CONSOLE) */}
        <div className="xl:col-span-5 flex flex-col bg-gray-900 rounded-3xl border border-gray-800 text-gray-300 overflow-hidden shadow-xl min-h-[520px]">
          
          {/* HEADER ROW */}
          <div className="bg-gray-950 px-5 py-4 flex items-center justify-between border-b border-gray-850 flex-shrink-0">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
              <span className="text-[10px] font-mono font-bold text-gray-400 uppercase ml-2 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-[#FF6B00]" />
                PACKET INSPECTOR
              </span>
            </div>

            {selectedLog && (
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-gray-500">
                <span className="text-gray-400">ID:</span>
                <span className="text-white font-bold">{selectedLog.id}</span>
              </div>
            )}
          </div>

          {/* IF NO LOG IS SELECTED */}
          {!selectedLog ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-500">
              <Cpu className="w-10 h-10 text-gray-700 animate-spin-slow mb-3" />
              <p className="font-mono text-xs">Awaiting webhook delivery events...</p>
              <p className="text-[10px] text-gray-600 mt-1 max-w-xs">Enable the live stream above or simulate a payload to begin inspecting.</p>
            </div>
          ) : (
            <>
              {/* ENDPOINT URL BANNER inside inspector */}
              <div className="bg-gray-950/70 border-b border-gray-850 px-5 py-3 text-[10px] font-mono flex items-center justify-between gap-3 text-gray-400">
                <div className="truncate">
                  <span className="text-emerald-400 font-bold mr-1.5">POST</span>
                  <span className="hover:text-white select-all">{selectedLog.url}</span>
                </div>
                <button
                  onClick={() => handleCopyText(selectedLog.url, 'url')}
                  className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white shrink-0"
                  title="Copy Endpoint Target URL"
                >
                  {copiedType === 'url' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {/* TABS SELECTOR */}
              <div className="bg-gray-950 flex border-b border-gray-850 text-[10px] font-mono">
                <button
                  onClick={() => setActiveTab('payload')}
                  className={`px-4 py-3 font-bold border-b-2 transition-all cursor-pointer ${
                    activeTab === 'payload' 
                      ? 'border-[#FF6B00] text-white bg-gray-900' 
                      : 'border-transparent text-gray-500 hover:text-gray-350'
                  }`}
                >
                  JSON Payload
                </button>

                <button
                  onClick={() => setActiveTab('headers')}
                  className={`px-4 py-3 font-bold border-b-2 transition-all cursor-pointer ${
                    activeTab === 'headers' 
                      ? 'border-[#FF6B00] text-white bg-gray-900' 
                      : 'border-transparent text-gray-500 hover:text-gray-350'
                  }`}
                >
                  HTTP Request Headers
                </button>

                {selectedLog.status === 'failed' && (
                  <button
                    onClick={() => setActiveTab('troubleshoot')}
                    className={`px-4 py-3 font-bold border-b-2 transition-all cursor-pointer ${
                      activeTab === 'troubleshoot' 
                        ? 'border-red-500 text-red-400 bg-gray-900' 
                        : 'border-transparent text-gray-500 hover:text-red-400'
                    }`}
                  >
                    Failure Diagnostics
                  </button>
                )}
              </div>

              {/* CORE CODE SHELF VIEW */}
              <div className="flex-1 p-5 overflow-auto font-mono text-[11px] leading-relaxed relative bg-gray-900">
                {activeTab === 'payload' && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between text-[10px] text-gray-500 border-b border-gray-800 pb-2">
                      <span>MAPPED DATA SCHEMAS ({selectedLog.event})</span>
                      <button
                        onClick={() => handleCopyText(selectedLog.payload, 'payload')}
                        className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg text-[9px] text-gray-400 hover:text-white hover:bg-white/10 transition-colors select-none"
                      >
                        {copiedType === 'payload' ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Payload</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="text-gray-300 whitespace-pre-wrap select-all selection:bg-[#FF6B00]/40 overflow-x-auto">
                      <code>{selectedLog.payload}</code>
                    </pre>
                  </div>
                )}

                {activeTab === 'headers' && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between text-[10px] text-gray-500 border-b border-gray-800 pb-2">
                      <span>RAW METADATA SIGNATURES</span>
                      <button
                        onClick={() => handleCopyText(selectedLog.headers, 'headers')}
                        className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg text-[9px] text-gray-400 hover:text-white hover:bg-white/10 transition-colors select-none"
                      >
                        {copiedType === 'headers' ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Headers</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="text-gray-400 whitespace-pre-wrap select-all selection:bg-[#FF6B00]/40 overflow-x-auto">
                      <code>{selectedLog.headers}</code>
                    </pre>
                  </div>
                )}

                {activeTab === 'troubleshoot' && selectedLog.status === 'failed' && (
                  <div className="space-y-4 animate-in fade-in duration-200 text-xs">
                    <div className="border border-red-900 bg-red-950/20 p-4 rounded-2xl text-red-300 space-y-2">
                      <h5 className="font-bold flex items-center gap-1.5 text-red-400">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        Outbound Delivery Failure Detected
                      </h5>
                      <p className="text-[11px] leading-relaxed text-gray-300">
                        The local webhook receiver caught an incoming post request from the partner, but crashed during database insertion.
                      </p>
                      <div className="mt-3 text-[11px] pt-2 border-t border-red-900/40 text-red-200">
                        <strong>Error Payload Trace:</strong>
                        <p className="font-mono bg-black/40 p-2.5 rounded-lg mt-1 text-red-400 border border-red-900/30 whitespace-pre-wrap break-all">
                          {selectedLog.errorMessage}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 bg-gray-950 rounded-2xl space-y-2 border border-gray-850">
                      <h6 className="font-bold text-white text-[11px] uppercase tracking-wider">Suggested Correction Checklist:</h6>
                      <ul className="list-disc list-inside space-y-1.5 text-[11px] text-gray-400">
                        <li>Verify connection strings to your cloud database instance.</li>
                        <li>Verify that the subscribed partner is using correct headers signature tokens.</li>
                        <li>Verify if payload values exceed column size capacities.</li>
                        <li>Try clicking <strong>Replay Request</strong> below to resend identical packet buffers.</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              {/* ACTION FOOTER BAR */}
              <div className="bg-gray-950 border-t border-gray-850 px-5 py-3.5 flex items-center justify-between text-[11px] font-mono shrink-0">
                <span className="text-gray-500">Latency: {selectedLog.responseTimeMs}ms</span>
                <button
                  onClick={() => handleReplayLog(selectedLog)}
                  className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer select-none"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Replay Webhook Payload</span>
                </button>
              </div>
            </>
          )}

        </div>

      </div>

      {/* 5. MANUAL WEBHOOK EVENT SIMULATION MODAL */}
      {showSimulator && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-950 w-full max-w-lg rounded-3xl border border-gray-150 dark:border-gray-900 shadow-2xl p-6 text-xs text-gray-900 dark:text-gray-100"
          >
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-900 pb-3.5 mb-4">
              <div className="flex items-center space-x-2">
                <span className="w-8 h-8 rounded-xl bg-[#FF6B00]/10 text-[#FF6B00] flex items-center justify-center text-sm">
                  ⚡
                </span>
                <div>
                  <h4 className="font-display font-black text-sm text-gray-950 dark:text-white">Simulate Partner Webhook Payload</h4>
                  <p className="text-[10px] text-gray-400 mt-0.5">Mock and broadcast an custom incoming POST packet into local logger</p>
                </div>
              </div>
              <button 
                onClick={() => setShowSimulator(false)}
                className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSimulateSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {/* Partner Select */}
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Sender Marketplace Partner</label>
                  <select
                    value={simProvider}
                    onChange={(e) => setSimProvider(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
                  >
                    <option value="Alibaba">Alibaba</option>
                    <option value="CJ Dropshipping">CJ Dropshipping</option>
                    <option value="Spocket">Spocket</option>
                    <option value="Local Ghanaian">Local Ghanaian (Kofi dispatch)</option>
                    <option value="Amazon UK">Amazon UK</option>
                    <option value="Paystack">Paystack</option>
                    <option value="DHL Express">DHL Express</option>
                  </select>
                </div>

                {/* Event Topic Select */}
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Webhook Event Topic</label>
                  <select
                    value={simEvent}
                    onChange={(e) => setSimEvent(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
                  >
                    <option value="order.created">order.created (New Sale Sync)</option>
                    <option value="product.updated">product.updated (Catalog Synced)</option>
                    <option value="inventory.low">inventory.low (Shortage warning)</option>
                    <option value="shipment.status_updated">shipment.status_updated (Tracking update)</option>
                    <option value="payment.disputed">payment.disputed (Refund / Chargeback)</option>
                    <option value="refund.processed">refund.processed (RMA returns)</option>
                  </select>
                </div>
              </div>

              {/* Status Code Picker */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-350">Simulated Target Response HTTP Code</label>
                <select
                  value={simStatus}
                  onChange={(e) => setSimStatus(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
                >
                  <option value={200}>200 OK — Successful Hook Intake</option>
                  <option value={201}>211 Created — New Database Sync Initialized</option>
                  <option value={400}>400 Bad Request — Missing Required Key SKU Field</option>
                  <option value={401}>401 Unauthorized — Stale Cryptographic Signatures</option>
                  <option value={404}>404 Not Found — Routing Endpoints Inactive</option>
                  <option value={500}>500 Internal Error — SQL Database Pool Exhaustion</option>
                </select>
              </div>

              {/* Custom Error Message input (only shown if code != 200/201) */}
              {(simStatus < 200 || simStatus >= 300) && (
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Simulated Error Diagnostics message</label>
                  <input
                    type="text"
                    placeholder="e.g. Connection pool limit exceeded. Cannot parse GPS lat."
                    value={simCustomError}
                    onChange={(e) => setSimCustomError(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:border-red-500 font-mono"
                  />
                </div>
              )}

              {/* Custom payload Override Textarea */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Custom JSON Payload Override</label>
                  <span className="text-[9px] text-[#FF6B00]">Optional — leave empty for auto-generated template</span>
                </div>
                <textarea
                  rows={4}
                  placeholder={`{\n  "custom_sync": true,\n  "payload_sku": "ALIBABA-MOCK"\n}`}
                  value={simCustomPayload}
                  onChange={(e) => setSimCustomPayload(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:border-[#FF6B00] font-mono text-[11px] resize-none"
                />
              </div>

              {/* ACTION FOOTER */}
              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100 dark:border-gray-900">
                <button
                  type="button"
                  onClick={() => setShowSimulator(false)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-900 text-gray-500 font-bold transition-all select-none cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isInjecting}
                  className="px-5 py-2 bg-[#FF6B00] hover:bg-[#E05E00] text-white rounded-xl font-bold transition-all flex items-center gap-1.5 select-none cursor-pointer"
                >
                  {isInjecting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Injecting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Broadcast Event</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
