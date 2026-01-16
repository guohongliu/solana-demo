'use client';

import { useState, useEffect, useCallback } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { 
  Keypair, 
  SystemProgram, 
  Transaction,
  LAMPORTS_PER_SOL,
  PublicKey
} from '@solana/web3.js';
import { 
  MINT_SIZE, 
  TOKEN_PROGRAM_ID, 
  createInitializeMintInstruction,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
  createMintToInstruction,
  getMint
} from '@solana/spl-token';
import { Plus, Loader2, CheckCircle2, AlertCircle, ExternalLink, Info, List, RefreshCw, Copy, Check } from 'lucide-react';

interface OwnedMint {
  address: string;
  balance: string;
  decimals: number;
}

export default function CreateMintDemo() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [step, setStep] = useState<string>('');
  const [mintAddress, setMintAddress] = useState<string | null>(null);
  const [txSignature, setTxSignature] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ownedMints, setOwnedMints] = useState<OwnedMint[]>([]);
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);

  // 扫描钱包下的所有 Mint
  const fetchOwnedMints = useCallback(async () => {
    if (!publicKey) return;
    
    setScanning(true);
    try {
      const tokenAccounts = await connection.getParsedTokenAccountsByOwner(publicKey, {
        programId: TOKEN_PROGRAM_ID,
      });

      const mints: OwnedMint[] = tokenAccounts.value.map((account) => {
        const info = account.account.data.parsed.info;
        return {
          address: info.mint,
          balance: info.tokenAmount.uiAmountString,
          decimals: info.tokenAmount.decimals,
        };
      });
      debugger
      setOwnedMints(mints);
    } catch (e) {
      console.error('扫描 Mint 失败:', e);
    } finally {
      setScanning(false);
    }
  }, [connection, publicKey]);

  useEffect(() => {
    if (publicKey) {
      fetchOwnedMints();
    } else {
      setOwnedMints([]);
    }
  }, [publicKey, fetchOwnedMints]);

  const handleCopy = (address: string) => {
    navigator.clipboard.writeText(address);
    setCopiedAddress(address);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  const handleCreateMint = async () => {
    if (!publicKey) return;

    setLoading(true);
    setError(null);
    setMintAddress(null);
    setTxSignature(null);

    try {
      // 1. 检查余额
      setStep('正在检查 SOL 余额...');
      const balance = await connection.getBalance(publicKey);
      const minRent = await connection.getMinimumBalanceForRentExemption(MINT_SIZE);
      if (balance < minRent + 0.01 * LAMPORTS_PER_SOL) {
        throw new Error(`余额不足。创建 Mint 需要约 ${(minRent / LAMPORTS_PER_SOL).toFixed(4)} SOL 租金。请先在 Devnet 获取 Airdrop。`);
      }

      // 2. 生成 Mint Keypair
      setStep('正在生成 Mint 账户...');
      const mintKeypair = Keypair.generate();
      const lamports = await connection.getMinimumBalanceForRentExemption(MINT_SIZE);

      // 3. 构建交易
      setStep('正在构建创建交易...');
      const transaction = new Transaction().add(
        // 创建账户指令
        SystemProgram.createAccount({
          fromPubkey: publicKey,
          newAccountPubkey: mintKeypair.publicKey,
          space: MINT_SIZE,
          lamports,
          programId: TOKEN_PROGRAM_ID,
        }),
        // 初始化 Mint 指令
        createInitializeMintInstruction(
          mintKeypair.publicKey,
          9, // 精度设置为 9
          publicKey, // Mint Authority
          publicKey  // Freeze Authority
        )
      );

      // 4. 发送并确认
      setStep('正在发送创建交易 (请在钱包确认)...');
      const signature = await sendTransaction(transaction, connection, {
        signers: [mintKeypair] // 这里需要传入 mintKeypair 作为额外的签名者
      });
      
      setStep('正在等待区块链确认...');
      const latestBlockhash = await connection.getLatestBlockhash();
      await connection.confirmTransaction({
        signature,
        ...latestBlockhash
      });

      setMintAddress(mintKeypair.publicKey.toBase58());
      setTxSignature(signature);
      setStep('成功创建 Token Mint！');

      // 刷新已拥有的 Mint 列表
      fetchOwnedMints();

    } catch (e: any) {
      console.error('创建失败:', e);
      setError(e.message || '创建过程中发生未知错误');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* 引导卡片 */}
      <div className="bg-gradient-to-br from-purple-600/10 to-blue-600/10 border border-purple-500/20 rounded-3xl p-8">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Info size={20} className="text-purple-400" />
          什么是 Token Mint？
        </h2>
        <p className="text-sm text-gray-400 leading-relaxed">
          在 Solana 上，创建一种新代币意味着创建一个 <b>Mint Account</b>。这个账户定义了代币的基本属性（如精度、谁有权铸造等）。创建 Mint 账户需要支付一笔 <b>租金 (Rent)</b>，在 Devnet 上这大约需要 0.0014 SOL。
        </p>
      </div>

      {/* 操作区 */}
      <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-8 space-y-8">
        {/* 创建部分 */}
        <div className="space-y-6 text-center">
          <div className="mx-auto w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center mb-4">
            <Plus size={32} className="text-purple-500" />
          </div>
          
          <div className="space-y-2">
            <h3 className="text-2xl font-bold">创建全新代币</h3>
            <p className="text-gray-500 text-sm">点击下方按钮在 Devnet 上发布您的专属 SPL Token</p>
          </div>

          <button
            onClick={handleCreateMint}
            disabled={loading || !publicKey}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-500 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-3 group"
          >
            {loading ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Plus className="group-hover:rotate-90 transition-transform" />
            )}
            {loading ? '处理中...' : '立即创建 Token Mint'}
          </button>

          {loading && (
            <div className="flex items-center justify-center gap-2 text-purple-400 animate-pulse">
              <span className="text-sm font-medium">{step}</span>
            </div>
          )}
        </div>

        {/* 分割线 */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/5"></div>
          </div>
          <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-bold text-gray-600">
            <span className="bg-[#0a0a0a] px-4">或管理已有代币</span>
          </div>
        </div>

        {/* 已有 Mint 列表 */}
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-gray-400">
              <List size={16} />
              <span className="text-sm font-bold uppercase tracking-wider">已持有的 Mint 列表</span>
            </div>
            <button
              onClick={fetchOwnedMints}
              disabled={scanning || !publicKey}
              className="p-1.5 hover:bg-white/5 rounded-lg transition-colors text-gray-500 hover:text-white"
            >
              <RefreshCw size={14} className={scanning ? 'animate-spin' : ''} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {ownedMints.length > 0 ? (
              ownedMints.map((mint) => (
                <div 
                  key={mint.address}
                  className="group bg-black/40 border border-white/5 hover:border-blue-500/30 rounded-2xl p-4 transition-all"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold text-blue-400/70 uppercase tracking-wider">Mint 地址</span>
                        <button 
                          onClick={() => handleCopy(mint.address)}
                          className="text-gray-600 hover:text-white transition-colors"
                        >
                          {copiedAddress === mint.address ? <Check size={10} className="text-green-500" /> : <Copy size={10} />}
                        </button>
                      </div>
                      <p className="font-mono text-[11px] text-gray-500 truncate group-hover:text-gray-300 transition-colors">
                        {mint.address}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-0.5">余额</p>
                      <p className="text-xs font-bold text-white">
                        {parseFloat(mint.balance).toLocaleString()}
                      </p>
                    </div>
                    <a
                      href={`https://explorer.solana.com/address/${mint.address}?cluster=devnet`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 bg-white/5 rounded-lg text-gray-500 hover:text-blue-400 transition-all"
                    >
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center border border-dashed border-white/5 rounded-2xl bg-black/20">
                <p className="text-gray-600 text-xs italic">未发现持有的代币</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 结果展示 */}
      {mintAddress && (
        <div className="bg-green-500/5 border border-green-500/20 rounded-3xl p-8 space-y-4 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center gap-3 text-green-400 mb-2">
            <CheckCircle2 size={24} />
            <h4 className="text-lg font-bold">Token Mint 创建成功！</h4>
          </div>
          
          <div className="space-y-4">
            <div>
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Mint 地址 (合约地址)</p>
              <div className="bg-black/40 p-3 rounded-xl font-mono text-sm text-blue-400 break-all border border-white/5">
                {mintAddress}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={`https://explorer.solana.com/address/${mintAddress}?cluster=devnet`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-medium transition-colors"
              >
                <ExternalLink size={14} />
                查看 Mint 账户
              </a>
              <a
                href={`https://explorer.solana.com/tx/${txSignature}?cluster=devnet`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-medium transition-colors"
              >
                <ExternalLink size={14} />
                查看交易详情
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 错误提示 */}
      {error && (
        <div className="bg-red-500/5 border border-red-500/20 rounded-3xl p-6 flex items-start gap-4 text-red-400">
          <AlertCircle className="shrink-0 mt-1" />
          <div className="space-y-1">
            <p className="font-bold">创建失败</p>
            <p className="text-sm opacity-80">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}
