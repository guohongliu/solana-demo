'use client';

import SplTokenDemo from "@/components/SplTokenDemo";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function SplTokenDemoPage() {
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
        <div className="max-w-4xl mx-auto px-6 mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent mb-4">
            SPL Token 交互演示
          </h1>
          <p className="text-gray-400 max-w-2xl leading-relaxed">
            了解如何在 Solana 上与 SPL Token 程序进行交互。本示例演示了如何查询 Token 余额、理解 ATA 账户模型以及执行代币转账。
          </p>
        </div>
        
        <SplTokenDemo />
      </div>

      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[10%] right-[5%] w-[40%] h-[40%] bg-blue-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[10%] left-[5%] w-[40%] h-[40%] bg-purple-900/10 rounded-full blur-[120px]" />
      </div>
    </div>
  );
}
