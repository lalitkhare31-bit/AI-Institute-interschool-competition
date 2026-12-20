'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Certificate } from '@/types';
import {
  Award,
  Download,
  Printer,
  CheckCircle2,
  ShieldCheck,
  BrainCircuit,
  QrCode,
} from 'lucide-react';

export default function StudentCertificatesPage() {
  const { user, studentData } = useAuth();
  const studentId = studentData?.id || user?.id || 'student-1';

  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);

  useEffect(() => {
    fetch(`/api/certificates?student_id=${studentId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCertificates(data);
          setSelectedCert(data[0]);
        }
      });
  }, [studentId]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Digital Certificates of Achievement
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Authenticated and verifiable certificates issued by AI Institute Satana
          </p>
        </div>

        {selectedCert && (
          <button
            onClick={handlePrint}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 self-start sm:self-auto"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save as PDF</span>
          </button>
        )}
      </div>

      {certificates.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
          <Award className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No Certificates Issued Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Certificates are issued following round evaluation and approval by the competition committee. Complete Round 1 to qualify.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Certificate Selection Tabs */}
          {certificates.length > 1 && (
            <div className="flex gap-2">
              {certificates.map((cert) => (
                <button
                  key={cert.id}
                  onClick={() => setSelectedCert(cert)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                    selectedCert?.id === cert.id
                      ? 'bg-blue-600 text-white shadow'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {cert.title}
                </button>
              ))}
            </div>
          )}

          {/* Certificate Diploma Surface */}
          {selectedCert && (
            <div className="bg-white rounded-3xl p-8 sm:p-14 border-8 border-double border-blue-900/40 shadow-2xl space-y-8 relative overflow-hidden print:border-none print:shadow-none print:p-0">
              {/* Subtle watermark */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
                <BrainCircuit className="w-96 h-96 text-blue-950" />
              </div>

              {/* Certificate Top Header */}
              <div className="text-center space-y-2 relative z-10 border-b-2 border-slate-200 pb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-700 via-indigo-600 to-cyan-500 p-0.5 mx-auto shadow-md flex items-center justify-center mb-2">
                  <div className="w-full h-full bg-slate-900 rounded-[13px] flex items-center justify-center">
                    <BrainCircuit className="w-8 h-8 text-cyan-400" />
                  </div>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-serif uppercase">
                  AI Institute Satana
                </h2>
                <p className="text-xs font-bold text-blue-700 uppercase tracking-widest">
                  Satana, Taluka Baglan, District Nashik, Maharashtra
                </p>
                <p className="text-xs text-slate-500 font-medium">
                  Interschool Artificial Intelligence Competition 2026–27
                </p>
              </div>

              {/* Certificate Body Text */}
              <div className="text-center space-y-4 py-4 relative z-10 font-serif">
                <p className="text-xs sm:text-sm text-slate-500 uppercase tracking-widest">
                  This is proudly presented to
                </p>

                <h3 className="text-3xl sm:text-4xl font-extrabold text-blue-950 tracking-tight underline decoration-amber-400 decoration-2 underline-offset-8">
                  {selectedCert.student_name}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed pt-2">
                  of <strong>{selectedCert.school_name}</strong> (Standard {selectedCert.standard}th),
                  for commendable performance and qualification in{' '}
                  <strong className="text-slate-900">{selectedCert.title}</strong> of the Interschool AI Competition 2026–27.
                </p>
              </div>

              {/* Signatures & Seal Bar */}
              <div className="pt-8 border-t border-slate-200 grid grid-cols-3 items-end text-center relative z-10">
                <div className="space-y-1">
                  <p className="font-mono text-xs text-slate-400">Dr. S. Deshmukh</p>
                  <div className="w-28 h-0.5 bg-slate-300 mx-auto" />
                  <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    Jury Chair
                  </p>
                </div>

                {/* Golden Official Seal */}
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full border-4 border-amber-500 bg-amber-50 flex items-center justify-center shadow-inner text-amber-700">
                    <Award className="w-8 h-8" />
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 mt-1 uppercase font-bold">
                    Official Seal
                  </span>
                </div>

                <div className="space-y-1">
                  <p className="font-mono text-xs text-slate-400">Director, AIS</p>
                  <div className="w-28 h-0.5 bg-slate-300 mx-auto" />
                  <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    Director, AI Institute
                  </p>
                </div>
              </div>

              {/* Verification Footer with Certificate Number */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-slate-400 relative z-10">
                <span className="text-slate-600 font-bold">
                  Certificate ID: <strong className="text-blue-700">{selectedCert.certificate_number}</strong>
                </span>
                <span>Issued on: {new Date(selectedCert.issued_at).toLocaleDateString()}</span>
                <span className="text-emerald-600 font-bold">Status: Valid & Verified ✓</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
