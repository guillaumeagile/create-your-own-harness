import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/auth';
import { groupRepository } from '@/features/groups/repositories/groupRepository';
import { itemRepository } from '@/features/items/repositories/itemRepository';
import type { GroupId, UserId } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { PageShell } from '@/components/ui/PageShell';
import { AddItemForm } from './AddItemForm';
import { ItemRow } from './ItemRow';

export default async function GroupPage({ params }: { params: Promise<{ groupId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const { groupId } = await params;
  const gId = groupId as GroupId;
  const userId = session.user.id as UserId;

  const maybeGroup = groupRepository.findById(gId);
  if (maybeGroup.kind === 'none') notFound();

  const group = maybeGroup.value;
  if (!groupRepository.isMember(gId, userId)) redirect('/dashboard');

  const items = itemRepository.listForGroup(gId);
  const totalWeight = itemRepository.totalWeightForGroup(gId);
  const weightPercent = Math.min((totalWeight / group.maxWeight) * 100, 100);
  const isNearLimit = weightPercent >= 80;
  const isOverLimit = totalWeight > group.maxWeight;

  return (
    <PageShell>
      <div className="mb-6">
        <Link href="/dashboard" className="text-sm text-indigo-600 hover:underline">← Back to groups</Link>
      </div>

      <div className="mb-6">
        <h1 className="text-2xl font-bold">{group.name}</h1>
        <p className="text-gray-600 mt-1">{group.destination} · {group.date}</p>
        <p className="text-xs text-gray-400 font-mono mt-1">Invite code: {group.inviteCode}</p>
      </div>

      <Card className="mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-medium">Total weight</span>
          <span className={isOverLimit ? 'text-red-600 font-semibold' : isNearLimit ? 'text-amber-600 font-semibold' : 'text-gray-700'}>
            {totalWeight.toFixed(2)} / {group.maxWeight} kg
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${isOverLimit ? 'bg-red-500' : isNearLimit ? 'bg-amber-400' : 'bg-indigo-500'}`}
            style={{ width: `${weightPercent}%` }}
          />
        </div>
        {isOverLimit && <p className="text-xs text-red-600 mt-2" role="alert">Over max weight!</p>}
        {isNearLimit && !isOverLimit && <p className="text-xs text-amber-600 mt-2">Approaching max weight</p>}
      </Card>

      <div className="mb-6 space-y-2">
        {items.length === 0 ? (
          <p className="text-sm text-gray-500">No items yet. Add the first one below.</p>
        ) : (
          items.map(item => (
            <ItemRow key={item.id} item={item} groupId={gId} />
          ))
        )}
      </div>

      <Card>
        <h2 className="font-semibold mb-4">Add item</h2>
        <AddItemForm groupId={gId} />
      </Card>
    </PageShell>
  );
}
