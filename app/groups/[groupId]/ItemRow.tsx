'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Item } from '@/features/items/types';
import type { GroupId } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export function ItemRow({ item, groupId }: { item: Item; groupId: GroupId }) {
  const router = useRouter();
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function toggle() {
    setToggling(true);
    await fetch(`/api/groups/${groupId}/items/${item.id}`, { method: 'PATCH' });
    router.refresh();
    setToggling(false);
  }

  async function remove() {
    setDeleting(true);
    await fetch(`/api/groups/${groupId}/items/${item.id}`, { method: 'DELETE' });
    router.refresh();
    setDeleting(false);
  }

  return (
    <div className={`flex items-center gap-3 rounded-md border p-3 ${item.isPacked ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'}`}>
      <button
        onClick={toggle}
        disabled={toggling}
        aria-label={item.isPacked ? 'Mark as unpacked' : 'Mark as packed'}
        className={`w-5 h-5 rounded border-2 flex-shrink-0 transition-colors ${item.isPacked ? 'bg-green-500 border-green-500' : 'border-gray-400'}`}
      >
        {item.isPacked && <span className="text-white text-xs flex items-center justify-center">✓</span>}
      </button>
      <div className="flex-1 min-w-0">
        <span className={`text-sm font-medium ${item.isPacked ? 'line-through text-gray-400' : ''}`}>{item.name}</span>
        <span className="ml-2 text-xs text-gray-400">×{item.quantity} · {item.weight}kg · {item.category}</span>
      </div>
      <Button variant="danger" loading={deleting} onClick={remove} className="text-xs px-2 py-1">
        Delete
      </Button>
    </div>
  );
}
