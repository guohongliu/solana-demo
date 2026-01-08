'use client';

import { useState, useCallback, useEffect } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { 
  PublicKey, 
  SystemProgram, 
  Transaction, 
  LAMPORTS_PER_SOL
} from '@solana/web3.js';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Wallet, Send, RefreshCw, AlertTriangle, ExternalLink, ShieldCheck } from 'lucide-react';

export default function SolanaKeypairDemo() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();
  
  // 状态管理
  const [balance, setBalance] = useState<number | null>(null);
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [txSignature, setTxSignature] = useState('');
  const [error, setError] = useState('');

  // 查询余额
  const fetchBalance = useCallback(async (pubkey: PublicKey) => {
    try {
      const b = await connection.getBalance(pubkey);
      setBalance(b / LAMPORTS_PER_SOL);
    } catch (e) {
      console.error('获取余额失败:', e);
    }
  }, [connection]);

  // 当钱包连接或连接改变时，刷新余额
  useEffect(() => {
    if (publicKey) {
      fetchBalance(publicKey);
    } else {
      setBalance(null);
    }
  }, [publicKey, fetchBalance]);

  // 刷新余额
  const handleRefresh = () => {
    if (publicKey) {
      fetchBalance(publicKey);
    }
  };

  // 执行转账
  const handleTransfer = async () => {
    if (!publicKey || !recipient || !amount) return;

    setLoading(true);
    setError('');
    setTxSignature('');

    try {
      const toPubkey = new PublicKey(recipient);
      const lamports = parseFloat(amount) * LAMPORTS_PER_SOL;

      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: toPubkey,
          lamports: lamports,
        })
      );

      const signature = await sendTransaction(transaction, connection);

      // 等待确认
      const latestBlockhash = await connection.getLatestBlockhash();
      await connection.confirmTransaction({
        signature,
        ...latestBlockhash
      });

      setTxSignature(signature);
      fetchBalance(publicKey); // 更新余额
    } catch (e: any) {
      console.error('转账失败:', e);
      setError(e.message || '转账过程中发生错误');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white p-8">
      <div className="max-w-2xl mx-auto space-y-8 pt-12">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-white/5 pb-6">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-blue-600 bg-clip-text text-transparent">
              Solana Wallet Demo
            </h1>
            <p className="text-gray-500 mt-2">使用已连接的钱包进行 Devnet 交易</p>
          </div>
        </div>

        {!connected ? (
          /* Connect Wallet Placeholder */
          <div className="bg-white/[0.02] border border-white/5 backdrop-blur-md p-12 rounded-3xl text-center space-y-6">
            <div className="w-16 h-16 bg-purple-500/10 rounded-2xl flex items-center justify-center mx-auto text-purple-500">
              <Wallet size={32} />
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-2">未连接钱包</h2>
              <p className="text-gray-500 max-w-sm mx-auto">
                请先连接您的 Solana 钱包（如 Phantom）以开始查询余额和执行转账操作。
              </p>
            </div>
            <div className="flex justify-center">
              <WalletMultiButton />
            </div>
          </div>
        ) : (
          /* Connected Content */
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Account Info Card */}
            <div className="bg-white/[0.02] border border-white/5 backdrop-blur-md p-8 rounded-3xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <ShieldCheck size={80} />
              </div>
              
              <div className="flex justify-between items-start mb-8">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-purple-400 uppercase tracking-[0.2em]">当前钱包</span>
                  <p className="font-mono text-sm break-all text-gray-300 max-w-[280px] sm:max-w-md">
                    {publicKey?.toBase58()}
                  </p>
                </div>
                <button 
                  onClick={handleRefresh}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors text-gray-500 hover:text-white"
                  title="刷新余额"
                >
                  <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                </button>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em]">可用余额</span>
                <div className="text-4xl font-bold flex items-baseline gap-2 text-white">
                  {balance !== null ? balance.toFixed(4) : '---'}
                  <span className="text-lg font-medium text-gray-500">SOL</span>
                </div>
              </div>
            </div>

            {/* Transfer Section */}
            <div className="bg-white/[0.02] border border-white/5 backdrop-blur-md p-8 rounded-3xl">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500">
                  <Send size={20} />
                </div>
                <h2 className="text-xl font-semibold">快速转账</h2>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 ml-1">接收者公钥</label>
                  <input
                    type="text"
                    className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-sm font-mono focus:border-blue-500/50 outline-none transition-all placeholder:text-gray-700"
                    placeholder="粘贴目标钱包地址..."
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 ml-1">转账金额 (SOL)</label>
                  <input
                    type="number"
                    step="0.0001"
                    className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-sm font-mono focus:border-blue-500/50 outline-none transition-all placeholder:text-gray-700"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>

                <button
                  disabled={loading || !recipient || !amount}
                  onClick={handleTransfer}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-600 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-purple-500/10"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <RefreshCw size={18} className="animate-spin" />
                      正在请求钱包签名...
                    </span>
                  ) : '确认发送交易'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Status Messages */}
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl text-sm animate-in zoom-in duration-300 flex items-start gap-3">
            <AlertTriangle size={18} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {txSignature && (
          <div className="p-6 bg-green-500/10 border border-green-500/20 text-green-400 rounded-2xl space-y-3 animate-in zoom-in duration-300">
            <div className="flex items-center gap-2 font-bold">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              交易已提交并确认!
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">签名预览: {txSignature.slice(0, 8)}...{txSignature.slice(-8)}</span>
              <a 
                href={`https://explorer.solana.com/tx/${txSignature}?cluster=devnet`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs flex items-center gap-1 hover:text-white transition-colors underline underline-offset-4"
              >
                在 Explorer 查看 <ExternalLink size={12} />
              </a>
            </div>
          </div>
        )}

        {/* Security Info */}
        <div className="text-center">
          <p className="text-gray-600 text-[10px] flex items-center justify-center gap-1 uppercase tracking-widest">
            <ShieldCheck size={12} />
            所有交易均需通过您的钱包手动确认
          </p>
        </div>
      </div>
    </main>
  );
}
