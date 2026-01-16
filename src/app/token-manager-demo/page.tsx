'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowLeft, Rocket } from 'lucide-react';
import TokenManager from '@/components/TokenManager';

const WalletMultiButton = dynamic(
  () => import('@solana/wallet-adapter-react-ui').then((mod) => mod.WalletMultiButton),
  { ssr: false }
);

export default function TokenManagerPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white selection:bg-purple-500/30">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-purple-900/10 blur-[120px]" />
      </div>

      <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#0a0a0a]/50 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link 
            href="/"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span>Back to Home</span>
          </Link>
          <div className="scale-90 sm:scale-100">
            <WalletMultiButton />
          </div>
        </div>
      </nav>

      <div className="relative max-w-2xl mx-auto px-6 py-12 space-y-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-medium mb-2">
            <Rocket size={12} />
            <span>Token Factory</span>
          </div>
          <h1 className="text-3xl font-bold">Token Manager</h1>
          <p className="text-gray-400">
            Mint new SPL tokens and register their metadata (Name, Symbol, Icon, Website) on-chain in a single transaction.
          </p>
        </div>

        <TokenManager />
      </div>
    </main>
  );
}
