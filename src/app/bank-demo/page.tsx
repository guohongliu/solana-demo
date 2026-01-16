'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import dynamic from 'next/dynamic';

const WalletMultiButton = dynamic(
  () => import('@solana/wallet-adapter-react-ui').then((mod) => mod.WalletMultiButton),
  { ssr: false }
);

const BankDemo = dynamic(
  () => import('@/components/BankDemo'),
  { ssr: false }
);

export default function BankDemoPage() {
  return (
    <div className="min-h-screen p-8 font-[family-name:var(--font-geist-sans)]">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <Link 
            href="/"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回首页</span>
          </Link>
          <div className="scale-90 sm:scale-100">
            <WalletMultiButton />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-600">
            资金管理合约
          </h1>
          <p className="text-gray-400">
            演示去中心化银行功能：存款、提款与 PDA 资金托管。
          </p>
        </div>

        <BankDemo />
      </div>
    </div>
  );
}
