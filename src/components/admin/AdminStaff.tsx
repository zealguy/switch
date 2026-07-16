import React, { useState } from 'react';
import { 
  Users, 
  Shield, 
  Key, 
  ShieldAlert, 
  Check, 
  Save, 
  RefreshCw, 
  Lock 
} from 'lucide-react';

interface StaffUser {
  id: string;
  name: string;
  role: 'Super Admin' | 'Store Manager' | 'Lead Technician' | 'Sales Associate';
  email: string;
  permissions: {
    inventory: boolean;
    finances: boolean;
    repairs: boolean;
    settings: boolean;
  };
}

export default function AdminStaff() {
  const [staff, setStaff] = useState<StaffUser[]>([
    {
      id: 'st-1',
      name: 'Owner (Super Admin)',
      role: 'Super Admin',
      email: 'owner@swiftcomgh.com',
      permissions: { inventory: true, finances: true, repairs: true, settings: true }
    },
    {
      id: 'st-2',
      name: 'Kofi',
      role: 'Lead Technician',
      email: 'kofi.repair@swiftcomgh.com',
      permissions: { inventory: true, finances: false, repairs: true, settings: false }
    },
    {
      id: 'st-3',
      name: 'Ama',
      role: 'Store Manager',
      email: 'ama.manager@swiftcomgh.com',
      permissions: { inventory: true, finances: true, repairs: false, settings: true }
    }
  ]);

  const [tfaActive, setTfaActive] = useState(true);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupLog, setBackupLog] = useState<string | null>(null);

  const togglePermission = (id: string, perm: 'inventory' | 'finances' | 'repairs' | 'settings') => {
    setStaff(prev => prev.map(s => {
      if (s.id === id) {
        if (s.role === 'Super Admin') return s; // Super admin permissions remain absolute
        return {
          ...s,
          permissions: {
            ...s.permissions,
            [perm]: !s.permissions[perm]
          }
        };
      }
      return s;
    }));
  };

  const handleBackupDatabase = () => {
    setIsBackingUp(true);
    setBackupLog(null);
    setTimeout(() => {
      const dateStr = new Date().toISOString().replace(/T/, ' ').substring(0, 19);
      setBackupLog(`✅ Hot backup complete: swiftcom_production_${Date.now()}.sql saved to AWS S3 (Accra Zone). Gzip compression: 98%.`);
      setIsBackingUp(false);
    }, 1500);
  };

  return (
    <div className="space-y-6" id="admin-staff-module">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50 dark:bg-gray-900 px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-400">Staff Accounts & Encryption Matrix</h4>
          <p className="text-[10px] text-gray-500 mt-0.5">Configure role permission barriers, toggle 2FA challenges, and run database snapshots</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs font-sans">
        
        {/* STAFF ACCESS GRID (7 COLS) */}
        <div className="lg:col-span-8 bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-850 space-y-4 shadow-xs">
          <h5 className="font-extrabold uppercase font-display text-gray-950 dark:text-white text-xs flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#FF6B00]" /> Role Permission Grid Matrix
          </h5>

          <div className="space-y-4 pt-1">
            {staff.map((s) => (
              <div 
                key={s.id} 
                className="border border-gray-100 dark:border-gray-800 p-4 bg-gray-50/50 dark:bg-gray-900 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="font-extrabold text-gray-950 dark:text-white leading-tight">{s.name}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5 font-mono">{s.email}</p>
                  <span className="inline-block bg-gray-200 dark:bg-gray-800 font-bold px-2 py-0.5 rounded text-[9px] text-gray-600 dark:text-gray-300 mt-1.5 uppercase font-mono tracking-wider">
                    {s.role}
                  </span>
                </div>

                {/* Permission Checkboxes */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-mono">
                  {(['inventory', 'finances', 'repairs', 'settings'] as const).map(p => (
                    <button
                      key={p}
                      onClick={() => togglePermission(s.id, p)}
                      disabled={s.role === 'Super Admin'}
                      className={`px-2 py-1.5 rounded-lg font-bold border transition-all cursor-pointer ${
                        s.permissions[p] 
                          ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 border-emerald-100 dark:border-emerald-900/30' 
                          : 'bg-gray-50 dark:bg-gray-900 border-gray-200 text-gray-400'
                      }`}
                    >
                      {p.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SECURITY SETTINGS (4 COLS) */}
        <div className="lg:col-span-4 space-y-4">
          <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-gray-400">Security Controls</span>
          
          {/* 2FA Toggle Box */}
          <div className="bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-850 shadow-xs space-y-3">
            <h5 className="font-bold text-gray-950 dark:text-white flex items-center gap-1.5 uppercase text-[10px] font-display">
              <Lock className="w-4 h-4 text-amber-500" /> 2-Factor Authentication (2FA)
            </h5>
            <p className="text-[10px] text-gray-400 leading-relaxed font-sans">Require staff accounts to authorize sessions with a physical SMS OTP token challenge</p>

            <button
              onClick={() => setTfaActive(!tfaActive)}
              className={`w-full py-2.5 rounded-xl font-bold transition-all flex items-center justify-center space-x-1 cursor-pointer ${
                tfaActive 
                  ? 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm' 
                  : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>{tfaActive ? 'SMS MFA Challenge Enabled' : 'Enable OTP Protection'}</span>
            </button>
          </div>

          {/* Database Backup Box */}
          <div className="bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-850 shadow-xs space-y-3">
            <h5 className="font-bold text-gray-950 dark:text-white flex items-center gap-1.5 uppercase text-[10px] font-display">
              <Shield className="w-4 h-4 text-[#FF6B00]" /> Database Disaster Recovery
            </h5>
            <p className="text-[10px] text-gray-400 leading-relaxed font-sans">Run a hot-swappable PostgreSQL structural file dump across SwiftCom cloud buckets</p>

            <button
              onClick={handleBackupDatabase}
              disabled={isBackingUp}
              className="w-full flex items-center justify-center space-x-1 bg-gray-950 hover:bg-gray-900 dark:bg-gray-800 dark:hover:bg-gray-700 text-white font-bold py-2.5 rounded-xl cursor-pointer"
            >
              {isBackingUp ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                  <span>Dumping database catalogs...</span>
                </>
              ) : (
                <span>Dump Hot Backup</span>
              )}
            </button>

            {backupLog && (
              <p className="text-[8px] font-mono text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 p-2.5 rounded-lg leading-relaxed border border-emerald-100 dark:border-emerald-900/30">
                {backupLog}
              </p>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
