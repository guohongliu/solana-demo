'use client';

import CreateMintDemo from "@/components/CreateMintDemo";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

export default function CreateMintPage() {
  return (
    <div className="relative min-h-screen bg-[#0a0a0a]">
      {/* Top Navigation */}
      <div className="absolute top-6 left-6 z-10">
        <Link 
          href="/" 
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-all bg-white/[0.03] hover:bg-white/[0.08] px-5 py-2.5 rounded-2xl backdrop-blur-md border border-white/5"
        >
          <ArrowLeft size={18} />
          <span className="font-medium">返回首页</span>
        </Link>
      </div>

      <div className="pt-24 pb-12">
        <div className="max-w-2xl mx-auto px-6 mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <Sparkles size={24} className="text-purple-400" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
              创建新代币 (Mint)
            </h1>
          </div>
          <p className="text-gray-400 leading-relaxed">
            在 Solana 链上发行您自己的代币。通过这个演示，您将学习如何初始化一个全新的 Token Mint 账户，并将其发布到 Devnet。
          </p>
        </div>
        
        <CreateMintDemo />
      </div>

      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[5%] left-[10%] w-[40%] h-[40%] bg-purple-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[5%] right-[10%] w-[40%] h-[40%] bg-pink-900/10 rounded-full blur-[120px]" />
      </div>
    </div>
  );
}
