'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ITEM_CATEGORIES } from '@/features/items/schemas';
import type { GroupId } from '@/lib/types';

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string };

export function AddItemForm({ groupId }: { groupId: GroupId }) {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: 'idle' });
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [weight, setWeight] = useState('');
  const [category, setCategory] = useState<string>(ITEM_CATEGORIES[0]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState({ status: 'loading' });

    const res = await fetch(`/api/groups/${groupId}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, quantity: Number(quantity), weight: Number(weight), category }),
    });

    if (!res.ok) {
      const data: unknown = await res.json();
      const msg = (data as { error?: string })?.error ?? 'Failed to add item';
      setState({ status: 'error', message: typeof msg === 'string' ? msg : 'Failed to add item' });
      return;
    }

    router.refresh();
    setState({ status: 'idle' });
    setName(''); setQuantity('1'); setWeight('');
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <Input label="Item name" type="text" value={name} onChange={e => setName(e.target.value)} required />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Quantity" type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} required />
        <Input label="Weight (kg)" type="number" min="0.01" step="0.01" value={weight} onChange={e => setWeight(e.target.value)} required />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="category" className="text-sm font-medium text-gray-700">Category</label>
        <select
          id="category"
          value={category}
          onChange={e => setCategory(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {ITEM_CATEGORIES.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
      {state.status === 'error' && <p className="text-sm text-red-600" role="alert">{state.message}</p>}
      <Button type="submit" loading={state.status === 'loading'}>Add item</Button>
    </form>
  );
}
