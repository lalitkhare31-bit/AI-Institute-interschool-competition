'use client';

import React from 'react';
import { UserCheck, Shield } from 'lucide-react';

export default function AdminUsersPage() {
  const users = [
    {
      name: 'AI Institute Satana Administrator',
      role: 'admin',
      email: 'techrevolutee@gmail.com',
      assigned: 'Full Superadmin Access',
    },
    {
      name: 'Dr. Sunita Deshmukh',
      role: 'judge',
      email: 'sunita.deshmukh@evaluation.edu.in',
      assigned: 'Jury Panel: Rounds 2 & 3',
    },
    {
      name: 'Prof. Ramesh Patil',
      role: 'coordinator',
      email: 'ramesh.patil@mvpsatana.edu.in',
      assigned: "MVP High School, Satana",
    },
    {
      name: 'Mrs. Anita Sonawane',
      role: 'coordinator',
      email: 'anita.sonawane@jijamatasatana.org',
      assigned: 'Jijamata English Medium School, Satana',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          System Roles & Access Control
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Role-Based Access Control (RBAC) across Administrator, Judge, and Coordinator tiers
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600 uppercase">
              <th className="py-3.5 px-4">Name</th>
              <th className="py-3.5 px-4">Role</th>
              <th className="py-3.5 px-4">Email / Identifier</th>
              <th className="py-3.5 px-4">Jurisdiction / School</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u, i) => (
              <tr key={i} className="hover:bg-slate-50">
                <td className="py-3.5 px-4 font-bold text-slate-900">{u.name}</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                      u.role === 'admin'
                        ? 'bg-rose-100 text-rose-800'
                        : u.role === 'judge'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-slate-600 font-mono">{u.email}</td>
                <td className="py-3.5 px-4 text-slate-700 font-medium">{u.assigned}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
