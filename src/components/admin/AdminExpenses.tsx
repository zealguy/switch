import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit, 
  DollarSign, 
  FileText, 
  TrendingDown, 
  TrendingUp, 
  Activity, 
  AlertTriangle,
  X
} from 'lucide-react';

export interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
  date: string;
  receiptAttached?: string;
}

interface AdminExpensesProps {
  expenses: Expense[];
  onAddExpense: (exp: Expense) => void;
  onEditExpense: (exp: Expense) => void;
  onDeleteExpense: (id: string) => void;
  settledRevenue: number;
}

export default function AdminExpenses({
  expenses,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
  settledRevenue
}: AdminExpensesProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  // Form states
  const [amount, setAmount] = useState<number>(0);
  const [category, setCategory] = useState('Salaries');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [receiptAttached, setReceiptAttached] = useState<string>('');

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = settledRevenue - totalExpenses;
  const profitMargin = settledRevenue > 0 ? (netProfit / settledRevenue) * 100 : 0;

  const handleOpenAdd = () => {
    setEditingExpense(null);
    setAmount(0);
    setCategory('Salaries');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setReceiptAttached('');
    setIsOpen(true);
  };

  const handleOpenEdit = (exp: Expense) => {
    setEditingExpense(exp);
    setAmount(exp.amount);
    setCategory(exp.category);
    setDescription(exp.description);
    setDate(exp.date);
    setReceiptAttached(exp.receiptAttached || '');
    setIsOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || !description) return;

    const payload: Expense = {
      id: editingExpense ? editingExpense.id : `exp-${Date.now()}`,
      amount: Number(amount),
      category,
      description,
      date,
      receiptAttached: receiptAttached || undefined
    };

    if (editingExpense) {
      onEditExpense(payload);
    } else {
      onAddExpense(payload);
    }
    setIsOpen(false);
  };

  const categoriesList = [
    'Rent',
    'Salaries',
    'Electricity',
    'Internet',
    'Marketing',
    'Repairs',
    'Transportation',
    'Miscellaneous'
  ];

  return (
    <div className="space-y-6" id="admin-expenses-module">
      
      {/* 1. TOP STATS SUMMARY BANNER */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Gross Revenue */}
        <div className="bg-white dark:bg-gray-950 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase text-gray-400">Total Settled Inflows</span>
            <h3 className="text-xl sm:text-2xl font-mono font-bold text-gray-900 dark:text-white mt-1">
              GHS {settledRevenue.toLocaleString()}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/20 flex items-center justify-center text-emerald-500">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Operating Expenses */}
        <div className="bg-white dark:bg-gray-950 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase text-gray-400">Operating Outflow</span>
            <h3 className="text-xl sm:text-2xl font-mono font-bold text-red-600 mt-1">
              GHS {totalExpenses.toLocaleString()}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950/20 flex items-center justify-center text-red-500">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>

        {/* Net Profit */}
        <div className="bg-white dark:bg-gray-950 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase text-gray-400">Net Operational Profit</span>
            <h3 className={`text-xl sm:text-2xl font-mono font-bold mt-1 ${netProfit >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
              GHS {netProfit.toLocaleString()}
            </h3>
          </div>
          <div className="text-right">
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${netProfit >= 0 ? 'bg-green-50 dark:bg-green-950/20 text-green-600' : 'bg-red-50 dark:bg-red-950/20 text-red-600'}`}>
              {profitMargin.toFixed(1)}% Margin
            </span>
          </div>
        </div>

      </div>

      {/* 2. LEDGER ACTIONS HEADER */}
      <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-900 px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-400">Operational Expense Ledger</h4>
          <p className="text-[10px] text-gray-500 mt-0.5">Accra headquarters utilities, salaries, and marketing tracking</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center space-x-1.5 bg-gray-950 hover:bg-gray-900 dark:bg-gray-800 dark:hover:bg-gray-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4 text-[#FF6B00]" />
          <span>Record New Expense</span>
        </button>
      </div>

      {/* 3. EXPENSES TABLE LEDGER */}
      <div className="bg-white dark:bg-gray-950 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden shadow-xs">
        <table className="w-full text-xs text-left">
          <thead className="bg-gray-950 text-white text-[10px] font-display uppercase tracking-widest">
            <tr>
              <th className="px-4 py-3">Expense ID</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Purpose & Description</th>
              <th className="px-4 py-3">GHS Amount</th>
              <th className="px-4 py-3 text-center">Receipt Log</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {expenses.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-gray-400 italic">No operational expense logs recorded yet.</td>
              </tr>
            ) : (
              expenses.map((e) => (
                <tr key={e.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/50">
                  <td className="px-4 py-3.5 font-mono">
                    <span className="text-gray-400 dark:text-gray-500">ID:</span> <span className="font-bold text-gray-900 dark:text-gray-200">{e.id}</span>
                    <p className="text-[10px] text-gray-400">{e.date}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="bg-[#FF6B00]/10 text-[#FF6B00] dark:bg-[#FF6B00]/20 font-bold px-2 py-0.5 rounded-md text-[10px]">
                      {e.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-gray-950 dark:text-white">{e.description}</p>
                  </td>
                  <td className="px-4 py-3.5 font-mono font-bold text-gray-900 dark:text-white">
                    GHS {e.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    {e.receiptAttached ? (
                      <span className="inline-flex items-center space-x-1 bg-green-50 dark:bg-green-950/20 text-green-600 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border border-green-100 dark:border-green-900/30">
                        <FileText className="w-3 h-3" />
                        <span>Receipt.pdf</span>
                      </span>
                    ) : (
                      <span className="text-gray-400 italic text-[10px]">No attachment</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(e)}
                      className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/20 dark:hover:bg-blue-900/40 text-blue-600 cursor-pointer"
                      title="Edit"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => { if (confirm('Delete this expense?')) onDeleteExpense(e.id); }}
                      className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-900/40 text-red-600 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 4. EXPENSE RECORDING MODAL */}
      {isOpen && (
        <div className="fixed inset-0 z-[70] bg-gray-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-md p-6 sm:p-8 relative shadow-2xl border border-gray-100 dark:border-gray-800">
            
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-500 hover:text-gray-950 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-display font-extrabold text-base text-gray-950 dark:text-white mb-5">
              {editingExpense ? 'Modify Expense Record' : 'Record Operating Expense'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
              
              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-300">GHS Amount</label>
                <input
                  type="number"
                  placeholder="e.g. 1500"
                  value={amount || ''}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  required
                  min={1}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-300">Expense Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none"
                >
                  {categoriesList.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-300">Purpose / Details</label>
                <input
                  type="text"
                  placeholder="e.g. Monthly showroom fiber internet renewal"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-300">Billing Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-300">Attach Receipt</label>
                  <select
                    value={receiptAttached}
                    onChange={(e) => setReceiptAttached(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none"
                  >
                    <option value="">No attachment</option>
                    <option value="Attached PDF">Receipt_Invoice.pdf</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold text-xs py-3.5 rounded-xl shadow-lg transition-colors cursor-pointer mt-4"
              >
                {editingExpense ? 'Apply Changes' : 'Confirm & Ledger Outflow'}
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
