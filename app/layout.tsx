import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Agentic Coding API',
  description: 'Web API built with Next.js and Bun',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
