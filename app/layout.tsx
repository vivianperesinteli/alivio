import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Alívio — Saia da dívida com dignidade',
  description: 'Entenda sua situação financeira sem julgamento e receba um script de negociação pronto para usar.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-alivio-bg">{children}</body>
    </html>
  );
}
