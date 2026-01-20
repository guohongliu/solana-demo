'use client';

import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { 
  Loader2, 
  RefreshCw, 
  ArrowDown, 
  Coins, 
  ArrowRightLeft,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function TokenSwapDemo() {
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const [loading, setLoading] = useState(false);
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [rate] = useState(10); // 1 SOL = 10 TOKEN (Demo Rate)

  // 模拟计算输出金额
  useEffect(() => {
    if (fromAmount && !isNaN(Number(fromAmount))) {
      setToAmount((Number(fromAmount) * rate).toString());
    } else {
      setToAmount('');
    }
  }, [fromAmount, rate]);

  const handleSwap = async () => {
    if (!publicKey) {
      toast.error("请先连接钱包");
      return;
    }

    if (!fromAmount || Number(fromAmount) <= 0) {
      toast.error("请输入有效金额");
      return;
    }

    try {
      setLoading(true);
      // 在实际应用中，这里会调用合约
      // const provider = getProvider();
      // const program = new Program(IDL, provider);
      // await program.methods.swapAForB(new BN(amount)).accounts({...}).rpc();
      
      // Demo 模式下，我们模拟一个延迟并显示说明
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.info(
        <div className="flex flex-col gap-1">
          <p className="font-bold text-blue-400">Demo 模式提示</p>
          <p className="text-xs">合约代码已在后端准备就绪 (programs/token_swap)。</p>
          <p className="text-xs">在真实环境中，你需要先部署合约并创建代币池。</p>
        </div>,
        { duration: 5000 }
      );
      
      toast.success(`模拟兑换成功: ${fromAmount} SOL -> ${toAmount} MOCK`);
    } catch (error) {
      console.error("Swap failed:", error);
      toast.error("兑换失败: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 rounded-3xl bg-white/[0.02] border-white/5 backdrop-blur-md overflow-hidden relative">
      <div className="space-y-6">
        {/* From Section */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">支付</span>
            <span className="text-gray-500">余额: 0.00 SOL</span>
          </div>
          <div className="relative group">
            <Input
              type="number"
              placeholder="0.0"
              value={fromAmount}
              onChange={(e) => setFromAmount(e.target.value)}
              className="h-16 text-2xl bg-white/[0.03] border-white/10 rounded-2xl focus:ring-purple-500/50 transition-all pl-4 pr-32"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-400 to-yellow-400 flex items-center justify-center text-[10px] font-bold">SOL</div>
              <span className="font-bold">SOL</span>
            </div>
          </div>
        </div>

        {/* Swap Icon */}
        <div className="flex justify-center -my-3 relative z-10">
          <button 
            className="p-3 rounded-2xl bg-[#1a1a1a] border border-white/10 hover:border-purple-500/50 hover:scale-110 transition-all group"
          >
            <ArrowDown className="w-5 h-5 text-gray-400 group-hover:text-purple-400" />
          </button>
        </div>

        {/* To Section */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">接收 (估算)</span>
            <span className="text-gray-500">余额: 0.00 MOCK</span>
          </div>
          <div className="relative">
            <Input
              type="number"
              placeholder="0.0"
              value={toAmount}
              readOnly
              className="h-16 text-2xl bg-white/[0.03] border-white/10 rounded-2xl focus:ring-purple-500/50 transition-all pl-4 pr-32"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-[10px] font-bold text-white">MOCK</div>
              <span className="font-bold text-white">MOCK</span>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/10 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">汇率</span>
            <span className="text-gray-300">1 SOL ≈ {rate} MOCK</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">滑点容差</span>
            <span className="text-gray-300">0.5%</span>
          </div>
        </div>

        {/* Swap Button */}
        <Button
          onClick={handleSwap}
          disabled={loading || !fromAmount}
          className={cn(
            "w-full h-14 rounded-2xl text-lg font-bold transition-all",
            "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500",
            "disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/20"
          )}
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              正在处理交易...
            </div>
          ) : (
            "立即兑换"
          )}
        </Button>

        {/* Contract Warning */}
        <div className="flex gap-2 p-3 rounded-xl bg-yellow-500/5 border border-yellow-500/10">
          <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0" />
          <p className="text-[10px] text-yellow-200/60 leading-normal">
            注意：这是一个教学演示。实际的代币兑换需要合约中存在足够的流动性池，并且用户已创建相应的代币账户 (ATA)。
          </p>
        </div>
      </div>
    </Card>
  );
}
