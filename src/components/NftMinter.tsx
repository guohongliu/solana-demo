'use client';

import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { useState, useMemo } from 'react';
import { Metaplex, walletAdapterIdentity } from '@metaplex-foundation/js';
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
  Zap,
  Tag,
  AtSign,
  Info
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function NftMinter() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [loading, setLoading] = useState(false);

  // Form State
  const [nftName, setNftName] = useState('');
  const [nftSymbol, setNftSymbol] = useState('');
  const [nftDescription, setNftDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [mintedAddress, setMintedAddress] = useState<string | null>(null);

  // Default image if none provided
  const previewImage = useMemo(() => {
    return imageUrl || "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?q=80&w=2832&auto=format&fit=crop";
  }, [imageUrl]);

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
        .use(walletAdapterIdentity(wallet));
      // 我们省略 irysStorage 以简化 Devnet 上的演示，直接使用现有 URI 或模拟上传
      // 在生产环境中，你需要配置 irysStorage 并确保钱包有足够的 SOL/Token

      toast.info("正在模拟上传元数据...");

      // 为了演示目的，我们直接使用用户输入的图片 URL 构建元数据。
      // 在实际生产中，你会使用 metaplex.nfts().uploadMetadata()，这需要 Irys 存储。
      const fakeMetadataUri = "https://arweave.net/demo-metadata-uri";

      toast.info("正在链上铸造 NFT...");

      const { nft } = await metaplex.nfts().create({
        uri: fakeMetadataUri,
        name: nftName,
        symbol: nftSymbol,
        sellerFeeBasisPoints: 500, // 5% 版税
        isMutable: true,
      }, { commitment: 'confirmed' });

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
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left: Form */}
        <Card className="p-6 rounded-3xl bg-white/[0.02] border-white/5 backdrop-blur-md relative overflow-hidden">
          <div className="space-y-5 relative z-10">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-2">
              <Tag size={18} className="text-purple-400" />
              NFT 基本信息
            </h3>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                  <AtSign size={12} /> 名称
                </label>
                <Input
                  placeholder="例如: Solana Masterpiece"
                  value={nftName}
                  onChange={(e) => setNftName(e.target.value)}
                  className="h-11 bg-white/[0.03] border-white/10 rounded-xl focus:ring-purple-500/50 transition-all font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                  <Tag size={12} /> 代号 (Symbol)
                </label>
                <Input
                  placeholder="例如: SOLM"
                  value={nftSymbol}
                  onChange={(e) => setNftSymbol(e.target.value)}
                  className="h-11 bg-white/[0.03] border-white/10 rounded-xl focus:ring-purple-500/50 transition-all font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                  <ImageIcon size={12} /> 图片 URL
                </label>
                <Input
                  placeholder="粘贴图片链接 (HTTPS)"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="h-11 bg-white/[0.03] border-white/10 rounded-xl focus:ring-purple-500/50 transition-all font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                  <Info size={12} /> 描述
                </label>
                <textarea
                  placeholder="描述您的 NFT 收藏品..."
                  value={nftDescription}
                  onChange={(e) => setNftDescription(e.target.value)}
                  className="w-full min-h-[80px] p-3 bg-white/[0.03] border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500/50 outline-none transition-all text-sm resize-none"
                />
              </div>
            </div>

            <Button
              onClick={handleMint}
              disabled={loading || !nftName || !nftSymbol}
              className={cn(
                "w-full h-12 rounded-xl text-md font-bold transition-all gap-2 mt-4",
                "bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 hover:opacity-90 shadow-lg shadow-purple-500/10"
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  正在处理...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  铸造 NFT
                </>
              )}
            </Button>
          </div>
        </Card>

        {/* Right: Preview */}
        <div className="space-y-6">
          <div className="flex flex-col items-center">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 w-full text-center">NFT 实时预览</p>
            <div className="group relative w-full aspect-square max-w-[320px] rounded-[2.5rem] overflow-hidden border border-white/10 bg-white/5 shadow-2xl shadow-purple-500/5">
              <img
                src={previewImage}
                alt="NFT Preview"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-end">
                <p className="text-white font-bold text-xl">{nftName || "我的超级 NFT"}</p>
                <p className="text-white/60 text-sm tracking-widest">{nftSymbol || "SYMBOL"}</p>
              </div>
              <div className="absolute top-4 right-4 px-3 py-1 bg-black/50 backdrop-blur-md rounded-full border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[10px] text-purple-300 font-bold uppercase tracking-wider italic">Devnet</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <div className="flex flex-col">
                <span className="text-[10px] text-gray-500 uppercase font-bold tracking-tight">授权校验</span>
                <span className="text-[11px] text-blue-300 font-medium">Verify Authority</span>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-purple-500/5 border border-purple-500/10 flex items-center gap-3">
              <Zap className="w-4 h-4 text-purple-400" />
              <div className="flex flex-col">
                <span className="text-[10px] text-gray-500 uppercase font-bold tracking-tight">存证协议</span>
                <span className="text-[11px] text-purple-300 font-medium">Permanent Storage</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Result */}
      {mintedAddress && (
        <div className="p-6 rounded-3xl bg-green-500/5 border border-green-500/20 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-green-500/20 flex items-center justify-center">
              <ImageIcon className="w-6 h-6 text-green-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-green-400">铸造成功！您已拥有此数字藏品</p>
              <p className="text-xs font-mono text-gray-400 truncate mt-1">{mintedAddress}</p>
            </div>
            <div className="flex gap-2">
              <a
                href={`https://explorer.solana.com/address/${mintedAddress}?cluster=devnet`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all"
                title="在浏览器中查看"
              >
                <ExternalLink className="w-5 h-5 text-gray-400" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
