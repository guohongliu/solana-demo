'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Key, Code, Rocket, ChevronRight, Github, Coins } from 'lucide-react';

const WalletMultiButton = dynamic(
  () => import('@solana/wallet-adapter-react-ui').then((mod) => mod.WalletMultiButton),
  { ssr: false }
);

const demos = [
  {
    title: "Solana Wallet Demo",
    description: "连接您的 Solana 钱包，支持余额查询、Devnet 转账等基础链上操作。",
    href: "/keypair-demo",
    icon: <Key className="text-purple-400" size={20} />,
    color: "from-purple-500/10 to-transparent",
    borderColor: "group-hover:border-purple-500/50",
    tag: "基础"
  },
  {
    title: "SPL Token Demo",
    description: "学习如何与 SPL Token 程序交互，包括查询余额、理解 ATA 模型及执行代币转账。",
    href: "/spl-token-demo",
    icon: <Coins className="text-blue-400" size={20} />,
    color: "from-blue-500/10 to-transparent",
    borderColor: "group-hover:border-blue-500/50",
    tag: "进阶"
  },
  {
    title: "Create Token Mint",
    description: "在 Solana Devnet 上发布您自己的全新 SPL Token，学习 Mint 账户的初始化过程。",
    href: "/create-mint",
    icon: <Rocket className="text-pink-400" size={20} />,
    color: "from-pink-500/10 to-transparent",
    borderColor: "group-hover:border-pink-500/50",
    tag: "进阶"
  },
  {
    title: "NFT Minter (Coming Soon)",
    description: "学习如何使用 Metaplex 协议在 Solana 上铸造自己的 NFT 集合。",
    href: "#",
    icon: <Rocket className="text-blue-400" size={20} />,
    color: "from-blue-500/10 to-transparent",
    borderColor: "group-hover:border-blue-500/50",
    tag: "进阶",
    disabled: true
  },
  {
    title: "Memo Contract (Anchor)",
    description: "实现一个备忘录智能合约，支持内容的存储、修改、删除，并带有所有者权限控制。",
    href: "/memo-demo",
    icon: <Code className="text-green-400" size={20} />,
    color: "from-green-500/10 to-transparent",
    borderColor: "group-hover:border-green-500/50",
    tag: "合约"
  },
  {
    title: "Bank Demo (PDA)",
    description: "演示去中心化银行功能：存款、提款与 PDA 资金托管。",
    href: "/bank-demo",
    icon: <Code className="text-indigo-400" size={20} />,
    color: "from-indigo-500/10 to-transparent",
    borderColor: "group-hover:border-indigo-500/50",
    tag: "合约"
  },
  {
    title: "Token Manager (Metadata)",
    description: "铸造新的 SPL Token 并注册元数据（名称、图标、官网），支持通过 Mint 地址查询。",
    href: "/token-manager-demo",
    icon: <Coins className="text-yellow-400" size={20} />,
    color: "from-yellow-500/10 to-transparent",
    borderColor: "group-hover:border-yellow-500/50",
    tag: "合约"
  },
  {
    title: "Address Lookup Table (ALTs)",
    description: "学习如何使用地址查找表 (ALTs) 压缩交易，并发送 Versioned Transactions (V0)。",
    href: "/alts-demo",
    icon: <Rocket className="text-cyan-400" size={20} />,
    color: "from-cyan-500/10 to-transparent",
    borderColor: "group-hover:border-cyan-500/50",
    tag: "进阶"
  }
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white selection:bg-purple-500/30">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#0a0a0a]/50 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center font-bold text-xs">
              S
            </div>
            <span className="font-semibold tracking-tight hidden sm:block">Solana Dev Mentor</span>
          </div>
          <div className="flex items-center gap-3 scale-90 sm:scale-100">
            <WalletMultiButton />
          </div>
        </div>
      </nav>

      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[25%] -left-[10%] w-[50%] h-[50%] bg-purple-900/10 rounded-full blur-[120px]" />
        <div className="absolute -bottom-[25%] -right-[10%] w-[50%] h-[50%] bg-blue-900/10 rounded-full blur-[120px]" />
      </div>

      <div className="relative max-w-4xl mx-auto px-6 py-20">
        {/* Header */}
        <div className="mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">
            Solana Dev Mentor
          </h1>
          <p className="text-gray-400 text-base max-w-xl leading-relaxed">
            探索 Solana 区块链开发的交互式示例。点击下方列表进入具体模块。
          </p>
        </div>

        {/* Demo List Layout */}
        <div className="space-y-4">
          {demos.map((demo, index) => (
            <Link
              key={index}
              href={demo.href}
              className={`group block relative overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-md transition-all ${demo.disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/[0.05] hover:border-white/10'}`}
            >
              <div className={`absolute inset-0 bg-gradient-to-r ${demo.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
              
              <div className="relative p-6 flex items-center gap-6">
                {/* Icon */}
                <div className="p-3 bg-gray-900/50 rounded-xl border border-white/5 group-hover:scale-110 transition-transform">
                  {demo.icon}
                </div>

                {/* Content */}
                <div className="flex-grow">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-lg font-semibold group-hover:text-white transition-colors">
                      {demo.title}
                    </h3>
                    <span className="text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 bg-white/5 border border-white/10 rounded text-gray-500">
                      {demo.tag}
                    </span>
                  </div>
                  <p className="text-gray-500 text-sm line-clamp-1 group-hover:text-gray-400 transition-colors">
                    {demo.description}
                  </p>
                </div>

                {/* Arrow */}
                <div className="text-gray-600 group-hover:text-white group-hover:translate-x-1 transition-all">
                  <ChevronRight size={20} />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-20 flex justify-between items-center text-gray-600 text-xs border-t border-white/5 pt-8">
          <p>基于 Next.js 15 + Solana Web3.js</p>
          <a href="#" className="flex items-center gap-1 hover:text-white transition-colors">
            <Github size={14} />
            GitHub
          </a>
        </div>
      </div>
    </main>
  );
}
