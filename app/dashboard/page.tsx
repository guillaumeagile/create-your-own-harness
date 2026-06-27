import { redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/auth';
import { listGroupsForUser } from '@/features/groups/use-cases/listGroupsForUser';
import type { UserId } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { PageShell } from '@/components/ui/PageShell';
import { Button } from '@/components/ui/Button';
import { SignOutButton } from './SignOutButton';
import { CreateGroupForm } from './CreateGroupForm';
import { JoinGroupForm } from './JoinGroupForm';

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const groups = listGroupsForUser(session.user.id as UserId);

  return (
    <PageShell>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">My Groups</h1>
          <p className="text-sm text-gray-500 mt-1">Welcome, {session.user.name}</p>
        </div>
        <SignOutButton />
      </div>

      <div className="grid gap-4 mb-8">
        {groups.length === 0 ? (
          <p className="text-gray-500 text-sm">No groups yet. Create one or join with an invite code.</p>
        ) : (
          groups.map(group => (
            <Link key={group.id} href={`/groups/${group.id}`}>
              <Card className="hover:border-indigo-300 transition-colors cursor-pointer">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-semibold">{group.name}</h2>
                    <p className="text-sm text-gray-600 mt-1">{group.destination} · {group.date}</p>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <p>{group.memberCount} member{group.memberCount !== 1 ? 's' : ''}</p>
                    <p>Max {group.maxWeight}kg</p>
                  </div>
                </div>
                <p className="mt-2 text-xs text-gray-400 font-mono">Invite: {group.inviteCode}</p>
              </Card>
            </Link>
          ))
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <h2 className="font-semibold mb-4">Create a group</h2>
          <CreateGroupForm />
        </Card>
        <Card>
          <h2 className="font-semibold mb-4">Join with invite code</h2>
          <JoinGroupForm />
        </Card>
      </div>
    </PageShell>
  );
}
