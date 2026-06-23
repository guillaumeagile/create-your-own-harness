import type { Metadata } from 'next';
import { ReactNode } from 'react';
import './app.css';

export const metadata: Metadata = {
  title: 'Trekking Backpack Planner',
  description: 'Collaborative backpack planning for trekking weekends',
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
