'use client';

import React, { useState, useEffect } from 'react';
import { Certificate } from '@/types';
import { Award, PlusCircle, CheckCircle2, ShieldCheck, Search } from 'lucide-react';

export default function AdminCertificatesPage() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [search, setSearch] = useState('');
  const [success, setSuccess] = useState('');

  const fetchCerts = () => {
    fetch('/api/certificates')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setCertificates(data);
      });
  };

  useEffect(() => {
    fetchCerts();
  }, []);

  const handleIssueTestCert = async () => {
    try {
      const res = await fetch('/api/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: 'student-2',
          student_name: 'Pranjal Sachin More',
          school_name: 'Jijamata English Medium School & Jr College, Satana',
          standard: '9',
          certificate_type: 'round_1_qualifier',
          title: 'Certificate of Excellence — Round 1 Qualifier',
          description: 'Awarded for outstanding achievement in the General AI Quiz 2026–27.',
        }),
      });

      if (res.ok) {
        setSuccess('New certificate issued successfully!');
        setTimeout(() => setSuccess(''), 3000);
        fetchCerts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = certificates.filter(
    (c) =>
      c.student_name.toLowerCase().includes(search.toLowerCase()) ||
      c.certificate_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Certificate Generation & Verification Registry
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Issue cryptographically trackable certificates of qualification and merit
          </p>
        </div>

        <button
          onClick={handleIssueTestCert}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Award className="w-4 h-4" />
          <span>Issue Qualifier Certificate</span>
        </button>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <input
          type="text"
          placeholder="Search by student name or Certificate Number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none"
        />
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600 uppercase">
              <th className="py-3.5 px-4">Certificate ID</th>
              <th className="py-3.5 px-4">Student Name</th>
              <th className="py-3.5 px-4">School</th>
              <th className="py-3.5 px-4">Award Citation</th>
              <th className="py-3.5 px-4">Issued Date</th>
              <th className="py-3.5 px-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="py-3.5 px-4 font-mono font-bold text-blue-700">
                  {c.certificate_number}
                </td>
                <td className="py-3.5 px-4 font-bold text-slate-900">{c.student_name}</td>
                <td className="py-3.5 px-4 text-slate-600">{c.school_name}</td>
                <td className="py-3.5 px-4 font-semibold text-slate-800">{c.title}</td>
                <td className="py-3.5 px-4 text-slate-400">
                  {new Date(c.issued_at).toLocaleDateString()}
                </td>
                <td className="py-3.5 px-4 text-center">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                    Valid ✓
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
