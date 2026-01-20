'use client';

import { useState } from 'react';
import { ArrowLeft, Wallet, Info, RefreshCw, ArrowRightLeft, Coins, Settings2 } from 'lucide-react';
import Link from 'next/link';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import TokenSwapDemo from '@/components/TokenSwapDemo';

export default function TokenSwapDemoPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white selection:bg-purple-500/30">
      {/* 背景装饰 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-12">
        {/* Navigation */}
        <div className="flex items-center justify-between mb-12">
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
        <div className="space-y-4 mb-12">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/20">
              <ArrowRightLeft className="w-8 h-8 text-purple-400" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">
              代币兑换 (Token Swap)
            </h1>
          </div>
          <p className="text-gray-400 text-lg max-w-2xl">
            学习如何在 Solana 上构建自动化做市商 (AMM) 或简单的代币兑换合约。本 Demo 演示了一个固定汇率的兑换池。
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Demo Area */}
          <div className="lg:col-span-2 space-y-6">
            <TokenSwapDemo />
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 backdrop-blur-md">
              <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-4">
                <Info className="w-5 h-5 text-blue-400" />
                原理解析
              </h2>
              <div className="space-y-4 text-sm text-gray-400">
                <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
                  <p className="text-blue-300 font-medium mb-1">1. 兑换池 (Pool)</p>
                  <p>一个存储了两种代币的金库账户 (Vault)，由 PDA (程序派生地址) 控制权限。</p>
                </div>
                <div className="p-3 rounded-xl bg-purple-500/5 border border-purple-500/10">
                  <p className="text-purple-300 font-medium mb-1">2. 固定汇率 (Fixed Rate)</p>
                  <p>演示中使用简单的 1:10 比例。在实际应用中通常使用 x * y = k 公式。</p>
                </div>
                <div className="p-3 rounded-xl bg-green-500/5 border border-green-500/10">
                  <p className="text-green-300 font-medium mb-1">3. CPI 调用</p>
                  <p>合约通过跨程序调用 (CPI) 与 SPL Token 程序交互完成转账。</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-gradient-to-br from-purple-500/10 to-blue-500/10 border border-white/5 backdrop-blur-md">
              <h2 className="text-lg font-bold text-white mb-2">合约代码提示</h2>
              <p className="text-sm text-gray-400 mb-4">
                查看 <code>programs/token_swap/src/lib.rs</code> 了解详细实现。
              </p>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  使用 Anchor 0.30.1
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  集成 SPL Token
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
