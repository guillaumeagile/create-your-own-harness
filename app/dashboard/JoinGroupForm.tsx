'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string };

export function JoinGroupForm() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: 'idle' });
  const [code, setCode] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState({ status: 'loading' });

    const res = await fetch('/api/groups/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inviteCode: code.toUpperCase() }),
    });

    if (!res.ok) {
      const data: unknown = await res.json();
      const msg = (data as { error?: string })?.error ?? 'Invalid invite code';
      setState({ status: 'error', message: typeof msg === 'string' ? msg : 'Invalid invite code' });
      return;
    }

    router.refresh();
    setState({ status: 'idle' });
    setCode('');
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <Input
        label="Invite code"
        type="text"
        value={code}
        onChange={e => setCode(e.target.value.toUpperCase())}
        placeholder="ABC123"
        maxLength={6}
        className="font-mono uppercase"
        required
      />
      {state.status === 'error' && <p className="text-sm text-red-600" role="alert">{state.message}</p>}
      <Button type="submit" loading={state.status === 'loading'}>Join</Button>
    </form>
  );
}
