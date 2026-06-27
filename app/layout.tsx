import './globals.css';
import type { ReactNode } from 'react';
import { SessionProvider } from '@/components/SessionProvider';

export const metadata = { title: 'Backpack Planner' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
