'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CreateGroupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [trekDate, setTrekDate] = useState('');
  const [maxWeight, setMaxWeight] = useState('15');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Group name is required');
      return;
    }

    setLoading(true);

    const response = await fetch('/api/groups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        destination: destination || undefined,
        trek_date: trekDate || undefined,
        max_weight: parseInt(maxWeight) * 1000, // Convert kg to grams
      }),
    });

    setLoading(false);

    if (response.ok) {
      const data = await response.json();
      router.push(`/groups/${data.groupId}`);
    } else {
      const data = await response.json();
      setError(data.error || 'Failed to create group');
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-900 via-green-800 to-teal-900 p-4">
      <div className="max-w-2xl mx-auto py-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center text-emerald-300 hover:text-emerald-200 mb-6"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Dashboard
        </Link>

        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8">
          <h1 className="text-3xl font-bold text-white mb-2">Create Trekking Group</h1>
          <p className="text-emerald-100/70 mb-8">Set up a new group for your next adventure</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-emerald-100 mb-2">
                Group Name *
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Weekend in the Alps"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-emerald-100/50 focus:ring-2 focus:ring-emerald-400 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label htmlFor="destination" className="block text-sm font-medium text-emerald-100 mb-2">
                Destination
              </label>
              <input
                id="destination"
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Chamonix, France"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-emerald-100/50 focus:ring-2 focus:ring-emerald-400 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label htmlFor="trekDate" className="block text-sm font-medium text-emerald-100 mb-2">
                Trek Date
              </label>
              <input
                id="trekDate"
                type="date"
                value={trekDate}
                onChange={(e) => setTrekDate(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-emerald-400 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label htmlFor="maxWeight" className="block text-sm font-medium text-emerald-100 mb-2">
                Max Backpack Weight (kg)
              </label>
              <input
                id="maxWeight"
                type="number"
                value={maxWeight}
                onChange={(e) => setMaxWeight(e.target.value)}
                min="1"
                max="50"
                step="0.5"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-emerald-400 focus:border-transparent outline-none"
              />
              <p className="text-emerald-100/50 text-sm mt-1">Recommended: 10-15kg for trekking</p>
            </div>

            {error && (
              <div className="bg-red-500/20 text-red-200 px-4 py-3 rounded-lg text-sm border border-red-500/30">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-emerald-400 disabled:to-teal-400 text-white font-semibold py-4 px-6 rounded-lg transition-all duration-200"
            >
              {loading ? 'Creating Group...' : 'Create Group'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
