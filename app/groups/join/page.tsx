'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function JoinGroupPage() {
  const router = useRouter();
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (inviteCode.length !== 6) {
      setError('Invite code must be 6 characters');
      return;
    }

    setLoading(true);

    const response = await fetch('/api/groups/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inviteCode: inviteCode.toUpperCase() }),
    });

    setLoading(false);

    if (response.ok) {
      const data = await response.json();
      router.push(`/groups/${data.groupId}`);
    } else {
      const data = await response.json();
      setError(data.error || 'Failed to join group');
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
          <h1 className="text-3xl font-bold text-white mb-2">Join a Group</h1>
          <p className="text-emerald-100/70 mb-8">Enter the 6-character invite code to join a trekking group</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="inviteCode" className="block text-sm font-medium text-emerald-100 mb-2">
                Invite Code
              </label>
              <input
                id="inviteCode"
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                required
                maxLength={6}
                placeholder="ABC123"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white text-center text-2xl tracking-widest placeholder-emerald-100/30 focus:ring-2 focus:ring-emerald-400 focus:border-transparent outline-none uppercase"
              />
              <p className="text-emerald-100/50 text-sm mt-2 text-center">
                Ask a group member for their invite code
              </p>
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
              {loading ? 'Joining...' : 'Join Group'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
