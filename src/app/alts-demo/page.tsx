'use client';

import AddressLookupTableDemo from '@/components/AddressLookupTableDemo';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function AltsDemoPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Navigation */}
        <div className="flex justify-between items-center">
          <Link 
            href="/" 
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            返回首页
          </Link>
          <WalletMultiButton />
        </div>

        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">
            地址查找表 (ALTs)
          </h1>
          <p className="text-gray-400">
            使用 ALTs 和版本化交易 (V0) 压缩交易体积，并突破 1232 字节的大小限制。
          </p>
        </div>

        {/* Demo Content */}
        <AddressLookupTableDemo />
      </div>
    </main>
  );
}
