'use client';

import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { useState } from 'react';
import { Metaplex, walletAdapterIdentity, irysStorage } from '@metaplex-foundation/js';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { 
  Loader2, 
  Image as ImageIcon, 
  Sparkles, 
  ExternalLink,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function NftMinter() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [loading, setLoading] = useState(false);
  const [nftName, setNftName] = useState('');
  const [nftSymbol, setNftSymbol] = useState('');
  const [nftDescription, setNftDescription] = useState('');
  const [mintedAddress, setMintedAddress] = useState<string | null>(null);

  const handleMint = async () => {
    if (!wallet.publicKey) {
      toast.error("请先连接钱包");
      return;
    }

    if (!nftName || !nftSymbol) {
      toast.error("请输入名称和符号");
      return;
    }

    try {
      setLoading(true);
      
      // 初始化 Metaplex
      const metaplex = Metaplex.make(connection)
        .use(walletAdapterIdentity(wallet))
        .use(irysStorage({
          address: 'https://devnet.irys.xyz',
          providerUrl: connection.rpcEndpoint,
          timeout: 60000,
        }));

      toast.info("正在上传元数据...");
      
      // 模拟元数据上传 (实际应用中会上传到 Irys/Arweave)
      // 注意：在 Devnet 上，irysStorage 可能需要一些 SOL
      const metadataUri = "https://arweave.net/example123"; // 简化演示

      toast.info("正在链上铸造 NFT...");
      
      const { nft } = await metaplex.nfts().create({
        uri: metadataUri,
        name: nftName,
        symbol: nftSymbol,
        sellerFeeBasisPoints: 500, // 5% 版税
        isMutable: true,
      });

      setMintedAddress(nft.address.toString());
      toast.success("NFT 铸造成功!");
      
    } catch (error) {
      console.error("Mint failed:", error);
      toast.error("铸造失败: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-8 rounded-3xl bg-white/[0.02] border-white/5 backdrop-blur-md relative overflow-hidden">
      {/* 装饰性背景 */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full -mr-16 -mt-16" />
      
      <div className="space-y-6 relative z-10">
        <div className="space-y-4">
          <div className="group">
            <label className="text-sm text-gray-400 mb-2 block ml-1">NFT 名称</label>
            <Input
              placeholder="例如: Solana Masterpiece"
              value={nftName}
              onChange={(e) => setNftName(e.target.value)}
              className="h-12 bg-white/[0.03] border-white/10 rounded-xl focus:ring-purple-500/50 transition-all"
            />
          </div>

          <div className="group">
            <label className="text-sm text-gray-400 mb-2 block ml-1">代号 (Symbol)</label>
            <Input
              placeholder="例如: SOLM"
              value={nftSymbol}
              onChange={(e) => setNftSymbol(e.target.value)}
              className="h-12 bg-white/[0.03] border-white/10 rounded-xl focus:ring-purple-500/50 transition-all"
            />
          </div>

          <div className="group">
            <label className="text-sm text-gray-400 mb-2 block ml-1">描述 (可选)</label>
            <textarea
              placeholder="描述您的 NFT 收藏品..."
              value={nftDescription}
              onChange={(e) => setNftDescription(e.target.value)}
              className="w-full min-h-[100px] p-4 bg-white/[0.03] border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500/50 outline-none transition-all text-sm resize-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex flex-col items-center text-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
            <span className="text-[10px] text-gray-400 uppercase tracking-wider">权限锁定</span>
            <span className="text-xs text-blue-300 font-medium">Master Edition</span>
          </div>
          <div className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/10 flex flex-col items-center text-center gap-2">
            <Zap className="w-5 h-5 text-purple-400" />
            <span className="text-[10px] text-gray-400 uppercase tracking-wider">存储协议</span>
            <span className="text-xs text-purple-300 font-medium">Irys / Arweave</span>
          </div>
        </div>

        <Button
          onClick={handleMint}
          disabled={loading || !nftName || !nftSymbol}
          className={cn(
            "w-full h-14 rounded-2xl text-lg font-bold transition-all gap-2",
            "bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 hover:scale-[1.02] active:scale-[0.98]",
            "disabled:opacity-50 disabled:scale-100 shadow-xl shadow-purple-500/20"
          )}
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              正在铸造...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              铸造 NFT
            </>
          )}
        </Button>

        {mintedAddress && (
          <div className="mt-6 p-4 rounded-2xl bg-green-500/5 border border-green-500/20 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                  <ImageIcon className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">铸造成功!</p>
                  <p className="text-sm font-mono text-green-300 truncate w-40">
                    {mintedAddress}
                  </p>
                </div>
              </div>
              <a 
                href={`https://explorer.solana.com/address/${mintedAddress}?cluster=devnet`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
              >
                <ExternalLink className="w-5 h-5 text-gray-400" />
              </a>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
