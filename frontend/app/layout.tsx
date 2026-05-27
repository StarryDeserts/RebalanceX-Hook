import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Providers from '@/components/providers';
import './globals.css';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  title: 'RebalanceX Hook — Self-stabilizing Uniswap v4 pools on X Layer',
  description:
    'Crowded same-side swaps pay higher LP fees. Rebalancing swaps get discounted. Enforced by Uniswap v4 Hooks on X Layer Testnet.',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
