'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PageShell } from '@/components/ui/PageShell';

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string };

export default function RegisterPage() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: 'idle' });
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState({ status: 'loading' });

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });

    if (!res.ok) {
      const data: unknown = await res.json();
      const msg = (data as { error?: string })?.error ?? 'Registration failed';
      setState({ status: 'error', message: typeof msg === 'string' ? msg : 'Registration failed' });
      return;
    }

    router.push('/login');
  }

  return (
    <PageShell>
      <Card className="max-w-sm mx-auto mt-20">
        <h1 className="text-xl font-semibold mb-6">Create account</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Name" type="text" value={name} onChange={e => setName(e.target.value)} required />
          <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required />
          <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" required />
          {state.status === 'error' && (
            <p className="text-sm text-red-600" role="alert">{state.message}</p>
          )}
          <Button type="submit" loading={state.status === 'loading'} className="w-full">
            Register
          </Button>
        </form>
        <p className="mt-4 text-sm text-gray-600">
          Already have an account?{' '}
          <Link href="/login" className="text-indigo-600 hover:underline">Sign in</Link>
        </p>
      </Card>
    </PageShell>
  );
}
