'use client';

import { ArrowLeft, Rocket, Info, ShieldCheck, Database, Layout } from 'lucide-react';
import Link from 'next/link';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import NftMinter from '@/components/NftMinter';

export default function NftDemoPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white selection:bg-blue-500/30">
      {/* 背景装饰 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[20%] right-[-5%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[10%] left-[-5%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px]" />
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
        <div className="space-y-4 mb-12 text-center lg:text-left">
          <div className="flex items-center gap-3 justify-center lg:justify-start">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/20">
              <Rocket className="w-8 h-8 text-blue-400" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">
              NFT 铸造 (Metaplex)
            </h1>
          </div>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto lg:mx-0">
            体验使用 Metaplex 协议在 Solana 上发行 NFT。我们将自动处理元数据上传、铸造权锁定和 Master Edition 创建。
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Main Minter Area */}
          <div className="lg:col-span-3">
            <NftMinter />
          </div>

          {/* Educational Sidebar */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 backdrop-blur-md">
              <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-4">
                <Info className="w-5 h-5 text-blue-400" />
                技术栈
              </h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blue-500/10 mt-1">
                    <ShieldCheck className="w-4 h-4 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-blue-300">Metaplex SDK</p>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      Solana 上的 NFT 标准，负责元数据管理和铸造。
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-purple-500/10 mt-1">
                    <Database className="w-4 h-4 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-purple-300">Irys (Arweave)</p>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      去中心化永久存储，用于保存 NFT 的图片和 JSON 元数据。
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-green-500/10 mt-1">
                    <Layout className="w-4 h-4 text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-green-300">Master Edition</p>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      特殊的 PDA 账户，用于确保证书的唯一性并管理发行总量。
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-white/5 backdrop-blur-md">
              <h3 className="text-sm font-bold text-white mb-2 italic">“代码即法律”</h3>
              <p className="text-[11px] text-gray-400 leading-normal">
                通过 Metaplex 铸造的 NFT 会将 SPL Token 的权限转移给 <strong>Metadata PDA</strong>。这意味着一旦铸造完成，除非通过协议定义的规则，否则任何人都无法篡改或补铸。
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
