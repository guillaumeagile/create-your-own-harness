'use client';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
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

export default function LoginPage() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: 'idle' });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState({ status: 'loading' });

    const result = await signIn('credentials', { email, password, redirect: false });

    if (result?.error) {
      setState({ status: 'error', message: 'Invalid email or password' });
    } else {
      router.push('/dashboard');
    }
  }

  return (
    <PageShell>
      <Card className="max-w-sm mx-auto mt-20">
        <h1 className="text-xl font-semibold mb-6">Sign in</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
          {state.status === 'error' && (
            <p className="text-sm text-red-600" role="alert">{state.message}</p>
          )}
          <Button type="submit" loading={state.status === 'loading'} className="w-full">
            Sign in
          </Button>
        </form>
        <p className="mt-4 text-sm text-gray-600">
          No account?{' '}
          <Link href="/register" className="text-indigo-600 hover:underline">Register</Link>
        </p>
      </Card>
    </PageShell>
  );
}
