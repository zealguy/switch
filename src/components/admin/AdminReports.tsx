import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Check, 
  Activity, 
  Play, 
  RefreshCw 
} from 'lucide-react';
import { Product, Order, RepairBooking } from '../../types';

interface AdminReportsProps {
  products: Product[];
  orders: Order[];
  repairs: RepairBooking[];
  expenses: { id: string; amount: number; category: string; description: string; date: string; receiptAttached?: string }[];
}

export default function AdminReports({ products, orders, repairs, expenses }: AdminReportsProps) {
  const [reportType, setReportType] = useState('sales');
  const [dateRange, setDateRange] = useState('mtd');
  const [isCompiling, setIsCompiling] = useState(false);
  const [downloadBlobUrl, setDownloadBlobUrl] = useState<string | null>(null);
  const [downloadFilename, setDownloadFilename] = useState('');

  const handleGenerateReport = () => {
    setIsCompiling(true);
    setDownloadBlobUrl(null);

    setTimeout(() => {
      let content = '';
      let filename = `SwiftCom_${reportType}_Report_${dateRange.toUpperCase()}.csv`;

      if (reportType === 'sales') {
        // Generate Sales CSV content
        content = 'Order ID,Customer Name,Phone,Delivery Address,Total Amount(GHS),Discount(GHS),Delivery Fee(GHS),Payment Method,Payment Status,Order Status,Created At\n';
        orders.forEach(o => {
          content += `"${o.id}","${o.customerName}","${o.phoneNumber}","${o.deliveryAddress}",${o.totalAmount},${o.discountApplied},${o.deliveryFee},"${o.paymentMethod}","${o.paymentStatus}","${o.orderStatus}","${o.createdAt}"\n`;
        });
      } else if (reportType === 'financial') {
        // Financial ledger report
        content = 'Ledger ID,Category,GHS Amount,Purpose/Description,Billing Date,Receipt Logs\n';
        expenses.forEach(e => {
          content += `"${e.id}","${e.category}",${e.amount},"${e.description}","${e.date}","${e.receiptAttached || 'None'}"\n`;
        });
      } else if (reportType === 'inventory') {
        // Low Stock / Catalog audit report
        content = 'SKU Code,Device Name,Brand,Category,GHS Price,In-Stock Quantity,Stock Health Status\n';
        products.forEach(p => {
          const sku = (p as any).sku || 'SW-LEGACY';
          const status = p.inventory === 0 ? 'OUT_OF_STOCK' : p.inventory < 5 ? 'LOW_STOCK' : 'HEALTHY';
          content += `"${sku}","${p.name}","${p.brand}","${p.category}",${p.price},${p.inventory},"${status}"\n`;
        });
      } else {
        // Repairs diagnostic turnaround report
        content = 'Repair ID,Client Name,Contact Phone,Device,Fault,Technician Assigned,Part Cost(GHS),Current Status\n';
        repairs.forEach(r => {
          content += `"${r.id}","${r.customerName}","${r.phoneNumber}","[${r.deviceType}] ${r.brand}","${r.problemDescription}","Kofi",150,"${r.status}"\n`;
        });
      }

      // Create downloadable Blob
      const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      
      setDownloadBlobUrl(url);
      setDownloadFilename(filename);
      setIsCompiling(false);
    }, 1200);
  };

  return (
    <div className="space-y-6" id="admin-reports-module">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50 dark:bg-gray-900 px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-400">Database Export Center</h4>
          <p className="text-[10px] text-gray-500 mt-0.5">Export clean tabular reports of active catalogs, customer purchases, repairs, or expenses</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-850 shadow-xs max-w-xl text-xs font-sans space-y-4">
        <h5 className="font-extrabold uppercase font-display text-gray-950 dark:text-white text-xs flex items-center gap-1.5">
          <FileText className="w-4 h-4 text-[#FF6B00]" /> Tabular Report Compiler
        </h5>

        <div className="grid grid-cols-2 gap-4">
          
          {/* Report Type */}
          <div className="space-y-1">
            <label className="font-bold text-gray-700 dark:text-gray-300">Report Focus Segment</label>
            <select
              value={reportType}
              onChange={(e) => { setReportType(e.target.value); setDownloadBlobUrl(null); }}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
            >
              <option value="sales">Sales & Orders Logbook</option>
              <option value="financial">Operating Expense Statements</option>
              <option value="inventory">Inventory Low-Stock Audits</option>
              <option value="repairs">Technical Repairs Turnaround</option>
            </select>
          </div>

          {/* Timeframe Range */}
          <div className="space-y-1">
            <label className="font-bold text-gray-700 dark:text-gray-300">Audit Date Range</label>
            <select
              value={dateRange}
              onChange={(e) => { setDateRange(e.target.value); setDownloadBlobUrl(null); }}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
            >
              <option value="today">Today's Operating Activity</option>
              <option value="last7">Last 7 Days (Weekly Audit)</option>
              <option value="mtd">Month to Date (MTD)</option>
              <option value="ytd">Year to Date (YTD)</option>
            </select>
          </div>

        </div>

        {/* Generate Trigger Button */}
        <button
          onClick={handleGenerateReport}
          disabled={isCompiling}
          className="w-full flex items-center justify-center space-x-1.5 bg-gray-950 hover:bg-gray-900 dark:bg-gray-800 dark:hover:bg-gray-700 text-white font-bold py-3.5 rounded-xl shadow-md transition-all cursor-pointer"
        >
          {isCompiling ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-white" />
              <span>Parsing Database tables...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 text-[#FF6B00]" />
              <span>Compile Tabular Ledger Report</span>
            </>
          )}
        </button>

        {/* Instant Download Action */}
        {downloadBlobUrl && (
          <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 p-4 rounded-2xl flex items-center justify-between animate-fade-in">
            <div className="flex items-center space-x-3 text-[11px]">
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 font-bold">
                ✓
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Report Compiled successfully!</p>
                <p className="text-gray-400 font-mono text-[10px]">{downloadFilename}</p>
              </div>
            </div>

            <a
              href={downloadBlobUrl}
              download={downloadFilename}
              className="flex items-center space-x-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-4 py-2.5 rounded-xl text-[10px] transition-all shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CSV</span>
            </a>
          </div>
        )}

      </div>

    </div>
  );
}
