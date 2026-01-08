import SolanaKeypairDemo from "@/components/SolanaKeypairDemo";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function KeypairDemoPage() {
  return (
    <div className="relative">
      <div className="absolute top-4 left-4 z-10">
        <Link 
          href="/" 
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors bg-gray-800/50 px-4 py-2 rounded-lg backdrop-blur-sm border border-gray-700"
        >
          <ArrowLeft size={16} />
          返回首页
        </Link>
      </div>
      <SolanaKeypairDemo />
    </div>
  );
}
