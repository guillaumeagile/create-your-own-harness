'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string };

export function CreateGroupForm() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: 'idle' });
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [maxWeight, setMaxWeight] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState({ status: 'loading' });

    const res = await fetch('/api/groups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, destination, date, maxWeight: Number(maxWeight) }),
    });

    if (!res.ok) {
      const data: unknown = await res.json();
      const msg = (data as { error?: string })?.error ?? 'Failed to create group';
      setState({ status: 'error', message: typeof msg === 'string' ? msg : 'Failed to create group' });
      return;
    }

    router.refresh();
    setState({ status: 'idle' });
    setName(''); setDestination(''); setDate(''); setMaxWeight('');
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <Input label="Group name" type="text" value={name} onChange={e => setName(e.target.value)} required />
      <Input label="Destination" type="text" value={destination} onChange={e => setDestination(e.target.value)} required />
      <Input label="Date" type="date" value={date} onChange={e => setDate(e.target.value)} required />
      <Input label="Max weight (kg)" type="number" min="1" step="0.1" value={maxWeight} onChange={e => setMaxWeight(e.target.value)} required />
      {state.status === 'error' && <p className="text-sm text-red-600" role="alert">{state.message}</p>}
      <Button type="submit" loading={state.status === 'loading'}>Create</Button>
    </form>
  );
}
