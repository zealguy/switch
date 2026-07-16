import React, { useState } from 'react';
import { 
  Wrench, 
  UserCheck, 
  Save, 
  Trash2, 
  TrendingUp, 
  X, 
  Check, 
  Activity, 
  AlertTriangle 
} from 'lucide-react';
import { RepairBooking } from '../../types';

interface AdminRepairsProps {
  repairs: RepairBooking[];
  onUpdateRepair: (id: string, status: RepairBooking['status'], notes?: string) => void;
}

export default function AdminRepairs({ repairs, onUpdateRepair }: AdminRepairsProps) {
  // Local state for technician assignment / part tracking
  const [selectedRepair, setSelectedRepair] = useState<RepairBooking | null>(null);
  
  // Custom states mapped locally for simulation
  const [techAssignments, setTechAssignments] = useState<Record<string, string>>({
    'rep-1': 'Kofi (Lead Technician)',
    'rep-2': 'Kwame (Logic Board Specialist)',
    'rep-3': 'Ama (Display Refurbisher)'
  });

  const [partsCosts, setPartsCosts] = useState<Record<string, number>>({
    'rep-1': 1200,
    'rep-2': 450,
    'rep-3': 1800
  });

  const [techNotes, setTechNotes] = useState('');
  const [techName, setTechName] = useState('Kofi (Lead Technician)');
  const [partsCost, setPartsCost] = useState(0);

  const handleOpenDiagnosis = (r: RepairBooking) => {
    setSelectedRepair(r);
    setTechNotes(r.notes || '');
    setTechName(techAssignments[r.id] || 'Kofi (Lead Technician)');
    setPartsCost(partsCosts[r.id] || 0);
  };

  const handleSaveDiagnosis = () => {
    if (!selectedRepair) return;

    // Apply local simulations
    setTechAssignments(prev => ({ ...prev, [selectedRepair.id]: techName }));
    setPartsCosts(prev => ({ ...prev, [selectedRepair.id]: Number(partsCost) }));
    
    // Save state upward to server API
    onUpdateRepair(selectedRepair.id, selectedRepair.status, techNotes);
    setSelectedRepair(null);
    alert('Diagnostic workbook and technician records saved successfully!');
  };

  const getStatusColor = (status: RepairBooking['status']) => {
    switch (status) {
      case 'Received':
        return 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/20';
      case 'Diagnosing':
        return 'bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-950/20';
      case 'Parts Ordered':
        return 'bg-orange-50 text-orange-700 border-orange-100 dark:bg-orange-950/20';
      case 'Repaired':
      case 'Ready':
        return 'bg-green-50 text-green-700 border-green-100 dark:bg-green-950/20';
      case 'Delivered':
        return 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-900';
    }
  };

  return (
    <div className="space-y-6" id="admin-repairs-module">
      
      {/* 1. PIPELINE SUMMARY */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50 dark:bg-gray-900 px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-400">Technician Workshop Pipeline</h4>
          <p className="text-[10px] text-gray-500 mt-0.5">Diagnose device logic boards, assign tech experts, and log genuine spare part replacements</p>
        </div>
      </div>

      {/* 2. REPAIRS REGISTRY TABLE */}
      <div className="border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 rounded-3xl overflow-hidden shadow-xs text-xs font-sans">
        <table className="w-full text-left">
          <thead className="bg-gray-950 text-white text-[10px] uppercase tracking-widest font-display">
            <tr>
              <th className="px-4 py-3">Client Details</th>
              <th className="px-4 py-3">Device & Fault Description</th>
              <th className="px-4 py-3">Assigned Expert</th>
              <th className="px-4 py-3 font-mono">Part Cost</th>
              <th className="px-4 py-3">Repair Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {repairs.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-gray-400 italic">No repair requests booked in system.</td>
              </tr>
            ) : (
              repairs.map((r) => {
                const assigned = techAssignments[r.id] || 'Unassigned';
                const cost = partsCosts[r.id] || 0;

                return (
                  <tr key={r.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/50">
                    <td className="px-4 py-4">
                      <p className="font-bold text-gray-950 dark:text-white">{r.customerName}</p>
                      <p className="text-[10px] text-gray-400 font-mono">{r.phoneNumber}</p>
                      <p className="text-[9px] text-gray-400 font-sans mt-0.5">Booked: {new Date(r.createdAt || r.preferredDate).toLocaleDateString()}</p>
                    </td>

                    <td className="px-4 py-4 max-w-xs">
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        [{r.deviceType}] {r.brand}
                      </span>
                      <p className="text-gray-500 text-[11px] leading-relaxed mt-0.5">
                        {r.problemDescription}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <span className="inline-flex items-center space-x-1 font-semibold text-gray-700 dark:text-gray-300">
                        <UserCheck className="w-3.5 h-3.5 text-[#FF6B00]" />
                        <span>{assigned}</span>
                      </span>
                    </td>

                    <td className="px-4 py-4 font-mono font-bold text-gray-900 dark:text-white">
                      GHS {cost.toLocaleString()}
                    </td>

                    <td className="px-4 py-4">
                      <span className={`px-2.5 py-1 rounded-md text-[9px] font-bold border ${getStatusColor(r.status)}`}>
                        {r.status}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-right">
                      <button
                        onClick={() => handleOpenDiagnosis(r)}
                        className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 font-bold text-[10px] transition-all cursor-pointer shadow-2xs"
                      >
                        Diagnose & Edit
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* DIAGNOSTIC WORKBOOK MODAL */}
      {selectedRepair && (
        <div className="fixed inset-0 z-[70] bg-gray-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-md p-6 sm:p-8 relative shadow-2xl border border-gray-100 dark:border-gray-800 font-sans text-xs">
            
            <button
              onClick={() => setSelectedRepair(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 text-gray-500"
            >
              <X className="w-4 h-4" />
            </button>

            <h4 className="font-display font-extrabold text-base text-gray-950 dark:text-white flex items-center gap-2 mb-1">
              <Wrench className="w-5 h-5 text-[#FF6B00]" />
              <span>Technical Diagnosis Workbook</span>
            </h4>
            <p className="text-[10px] text-gray-400 mb-4">Device: [{selectedRepair.deviceType}] {selectedRepair.brand}</p>

            <div className="space-y-4">
              
              {/* Pipeline Status */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-300">Set Technical Status</label>
                <select
                  value={selectedRepair.status}
                  onChange={(e) => setSelectedRepair({ ...selectedRepair, status: e.target.value as any })}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-850 bg-white dark:bg-gray-850 text-gray-950 dark:text-white font-semibold"
                >
                  {['Received', 'Diagnosing', 'Parts Ordered', 'Repaired', 'Ready', 'Delivered'].map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              {/* Assigned tech */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-300">Assign Technician</label>
                <select
                  value={techName}
                  onChange={(e) => setTechName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-850 bg-white dark:bg-gray-850 text-gray-950 dark:text-white"
                >
                  <option value="Kofi (Lead Technician)">Kofi (Lead Technician)</option>
                  <option value="Kwame (Logic Board Specialist)">Kwame (Logic Board Specialist)</option>
                  <option value="Ama (Display Refurbisher)">Ama (Display Refurbisher)</option>
                  <option value="Yaw (Accessory Repairer)">Yaw (Accessory Repairer)</option>
                </select>
              </div>

              {/* Parts costs */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-300">Genuine Parts Cost (GHS)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={partsCost || ''}
                  onChange={(e) => setPartsCost(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-850 bg-white dark:bg-gray-850 text-gray-950 dark:text-white font-mono"
                />
              </div>

              {/* Technician diagnostic logs */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-300">Technical Diagnostic Logs & Notes</label>
                <textarea
                  placeholder="Log specific circuit failures, micro-soldering notes, battery wear status..."
                  value={techNotes}
                  onChange={(e) => setTechNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-850 bg-white dark:bg-gray-850 text-gray-950 dark:text-white resize-none"
                ></textarea>
              </div>

              <button
                onClick={handleSaveDiagnosis}
                className="w-full flex items-center justify-center space-x-1.5 bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold py-3.5 rounded-xl shadow-lg transition-colors cursor-pointer mt-4"
              >
                <Save className="w-4 h-4" />
                <span>Save Diagnostic Workbook</span>
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
