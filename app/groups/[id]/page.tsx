import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { logout } from '../../actions';

async function getGroup(groupId: string, userId: string) {
  const response = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/groups/${groupId}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return data.group;
}

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  const userId = (session.user as any).id;
  const { id: groupId } = await params;
  const group = await getGroup(groupId, userId);

  if (!group) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-emerald-900 via-green-800 to-teal-900 p-4">
        <div className="max-w-2xl mx-auto py-8">
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8 text-center">
            <h1 className="text-2xl font-bold text-white mb-4">Group Not Found</h1>
            <p className="text-emerald-100/70 mb-6">You don't have access to this group or it doesn't exist.</p>
            <Link
              href="/dashboard"
              className="inline-block bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold py-3 px-6 rounded-lg"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const inviteCode = group.id.substring(0, 6).toUpperCase();

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-900 via-green-800 to-teal-900 p-4">
      <div className="max-w-6xl mx-auto py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center text-emerald-300 hover:text-emerald-200"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </Link>
          <form action={logout}>
            <button className="bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-4 rounded-lg transition-colors border border-white/20">
              Sign Out
            </button>
          </form>
        </div>

        {/* Group Info */}
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8 mb-6">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">{group.name}</h1>
              {group.destination && (
                <p className="text-emerald-100/70 text-lg">📍 {group.destination}</p>
              )}
              {group.trek_date && (
                <p className="text-emerald-100/70">
                  📅 {new Date(group.trek_date).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              )}
            </div>
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <p className="text-emerald-100/50 text-sm mb-1">Invite Code</p>
              <p className="text-2xl font-bold text-white tracking-widest">{inviteCode}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/5 rounded-lg p-4 border border-white/10">
              <p className="text-emerald-100/50 text-sm">Max Weight</p>
              <p className="text-xl font-bold text-white">{(group.max_weight / 1000).toFixed(1)} kg</p>
            </div>
          </div>
        </div>

        {/* Items Section - Placeholder for Phase 4 */}
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6">Backpack Items</h2>
          <div className="text-center py-12">
            <svg className="w-16 h-16 mx-auto text-emerald-100/30 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <p className="text-emerald-100/50 text-lg">No items yet</p>
            <p className="text-emerald-100/30 text-sm mt-2">Item management coming in Phase 4</p>
          </div>
        </div>
      </div>
    </main>
  );
}
