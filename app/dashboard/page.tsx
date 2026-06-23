import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { logout } from '../actions';

async function getUserGroups(userId: string) {
  const response = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/groups`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    return [];
  }

  const data = await response.json();
  return data.groups || [];
}

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  const userId = (session.user as any).id;
  const groups = await getUserGroups(userId);

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-900 via-green-800 to-teal-900 p-4">
      <div className="max-w-6xl mx-auto py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Dashboard</h1>
            <p className="text-emerald-100/70">Welcome, {session.user.name}</p>
          </div>
          <form action={logout}>
            <button className="bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-4 rounded-lg transition-colors border border-white/20">
              Sign Out
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Link
            href="/groups/create"
            className="bg-gradient-to-br from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-2xl p-6 flex flex-col items-center justify-center min-h-[200px] transition-all duration-200 hover:scale-105 shadow-lg shadow-emerald-500/30"
          >
            <svg className="w-12 h-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="text-xl font-semibold">Create New Group</span>
          </Link>

          <Link
            href="/groups/join"
            className="bg-white/10 hover:bg-white/20 text-white rounded-2xl p-6 flex flex-col items-center justify-center min-h-[200px] transition-all duration-200 border border-white/20 backdrop-blur-sm"
          >
            <svg className="w-12 h-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            <span className="text-xl font-semibold">Join with Code</span>
          </Link>
        </div>

        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6">Your Groups</h2>
          
          {groups.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 mx-auto text-emerald-100/30 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <p className="text-emerald-100/50 text-lg">No groups yet</p>
              <p className="text-emerald-100/30 text-sm mt-2">Create a group or join one with an invite code</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {groups.map((group: any) => (
                <Link
                  key={group.id}
                  href={`/groups/${group.id}`}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-6 transition-all duration-200 block"
                >
                  <h3 className="text-lg font-semibold text-white mb-2">{group.name}</h3>
                  {group.destination && (
                    <p className="text-emerald-100/70 text-sm mb-3">📍 {group.destination}</p>
                  )}
                  {group.trek_date && (
                    <p className="text-emerald-100/70 text-sm mb-3">
                      📅 {new Date(group.trek_date).toLocaleDateString()}
                    </p>
                  )}
                  <div className="flex items-center justify-between text-sm text-emerald-100/50">
                    <span>👥 {group.member_count} members</span>
                    <span>🎒 {group.packed_items}/{group.total_items} packed</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
