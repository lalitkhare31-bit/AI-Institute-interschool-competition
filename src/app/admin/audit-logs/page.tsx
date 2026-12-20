'use client';

import React, { useState, useEffect } from 'react';
import { AuditLog } from '@/types';
import { History, ShieldCheck } from 'lucide-react';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((res) => res.json())
      .then((data) => {
        if (data?.auditLogs) setLogs(data.auditLogs);
      });
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          System Security & Audit Trail
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Immutable event log tracing administrative actions, grading, and registrations
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse text-xs font-mono">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600 uppercase font-sans">
              <th className="py-3.5 px-4">Timestamp</th>
              <th className="py-3.5 px-4">Action</th>
              <th className="py-3.5 px-4">Actor</th>
              <th className="py-3.5 px-4">Target Entity</th>
              <th className="py-3.5 px-4">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50">
                <td className="py-3 px-4 text-slate-400">
                  {new Date(log.timestamp).toLocaleString()}
                </td>
                <td className="py-3 px-4">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px]">
                    {log.action}
                  </span>
                </td>
                <td className="py-3 px-4 font-bold text-slate-900 font-sans">
                  {log.actor_name} <span className="text-slate-400 font-normal">({log.actor_role})</span>
                </td>
                <td className="py-3 px-4 text-slate-600">{log.entity_type}</td>
                <td className="py-3 px-4 text-slate-700 max-w-sm truncate">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
