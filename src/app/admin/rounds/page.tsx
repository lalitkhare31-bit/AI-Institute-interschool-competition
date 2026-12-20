'use client';

import React, { useState, useEffect } from 'react';
import { CompetitionRound, RoundStatus } from '@/types';
import { Clock, Calendar, CheckCircle2, Save } from 'lucide-react';

export default function AdminRoundsPage() {
  const [rounds, setRounds] = useState<CompetitionRound[]>([]);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchRounds = () => {
    fetch('/api/rounds')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setRounds(data);
      });
  };

  useEffect(() => {
    fetchRounds();
  }, []);

  const handleFieldChange = (id: string, field: keyof CompetitionRound, val: any) => {
    setRounds((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: val } : r))
    );
  };

  const handleSaveRound = async (round: CompetitionRound) => {
    setSavingId(round.id);
    setSuccessMsg('');
    try {
      const res = await fetch('/api/rounds', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(round),
      });
      if (res.ok) {
        setSuccessMsg(`Round ${round.round_number} configuration updated successfully!`);
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Competition Rounds Schedule & Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Modify official competition dates, deadlines, and active statuses
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="space-y-6">
        {rounds.map((round) => (
          <div
            key={round.id}
            className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                  {round.round_number}
                </span>
                <h2 className="text-base font-bold text-slate-900">{round.title}</h2>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-slate-600">Status:</label>
                <select
                  value={round.round_status}
                  onChange={(e) =>
                    handleFieldChange(round.id, 'round_status', e.target.value as RoundStatus)
                  }
                  className="px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-200 bg-white"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="open">Registration Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="results_announced">Results Announced</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Scheduled / Due Date</label>
                <input
                  type="text"
                  value={round.scheduled_date}
                  onChange={(e) => handleFieldChange(round.id, 'scheduled_date', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Result Release Date</label>
                <input
                  type="text"
                  value={round.result_date}
                  onChange={(e) => handleFieldChange(round.id, 'result_date', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Max Marks</label>
                <input
                  type="number"
                  value={round.max_marks}
                  onChange={(e) => handleFieldChange(round.id, 'max_marks', Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                disabled={savingId === round.id}
                onClick={() => handleSaveRound(round)}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingId === round.id ? 'Saving...' : 'Save Round Settings'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
