'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import MemoDemo from '@/components/MemoDemo';

export default function MemoDemoPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <Link 
            href="/" 
            className="flex items-center text-gray-400 hover:text-white transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
            返回首页
          </Link>
          <WalletMultiButton />
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">
            Memo Contract
          </h1>
          <p className="text-gray-400">
            实现一个备忘录合约。支持内容的存储、修改、删除及权限控制。
          </p>
        </div>

        {/* Demo Section */}
        <MemoDemo />
      </div>
    </main>
  );
}
