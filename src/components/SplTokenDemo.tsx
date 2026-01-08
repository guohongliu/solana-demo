'use client';

import { useState, useCallback, useEffect } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { 
  PublicKey, 
  Transaction, 
  LAMPORTS_PER_SOL,
  Keypair,
  SystemProgram
} from '@solana/web3.js';
import { 
  createMint, 
  getOrCreateAssociatedTokenAccount, 
  mintTo, 
  transfer,
  getAccount,
  getMint,
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID
} from '@solana/spl-token';
import { Coins, Send, PlusCircle, RefreshCw, AlertCircle, ExternalLink, Loader2 } from 'lucide-react';

export default function SplTokenDemo() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();
  
  const [solBalance, setSolBalance] = useState<number | null>(null);
  const [tokenMint, setTokenMint] = useState<string>('');
  const [tokenBalance, setTokenBalance] = useState<string | null>(null);
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [txSignature, setTxSignature] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  // 获取 SOL 余额
  const fetchSolBalance = useCallback(async (pubkey: PublicKey) => {
    try {
      const b = await connection.getBalance(pubkey);
      setSolBalance(b / LAMPORTS_PER_SOL);
    } catch (e) {
      console.error('获取 SOL 余额失败:', e);
    }
  }, [connection]);

  // 获取 Token 余额
  const fetchTokenBalance = useCallback(async (pubkey: PublicKey, mintAddr: string) => {
    if (!mintAddr) return;
    try {
      const mint = new PublicKey(mintAddr);
      const ata = await connection.getTokenAccountsByOwner(pubkey, { mint });
      if (ata.value.length > 0) {
        const balanceResponse = await connection.getTokenAccountBalance(ata.value[0].pubkey);
        setTokenBalance(balanceResponse.value.uiAmountString || '0');
      } else {
        setTokenBalance('0');
      }
    } catch (e) {
      console.error('获取 Token 余额失败:', e);
      setTokenBalance(null);
    }
  }, [connection]);

  useEffect(() => {
    if (publicKey) {
      fetchSolBalance(publicKey);
      if (tokenMint) fetchTokenBalance(publicKey, tokenMint);
    } else {
      setSolBalance(null);
      setTokenBalance(null);
    }
  }, [publicKey, tokenMint, fetchSolBalance, fetchTokenBalance]);

  // 1. 创建一个新的 Token Mint (仅限演示)
  const handleCreateMint = async () => {
    if (!publicKey) return;
    setLoading(true);
    setError('');
    setStatus('正在请求 Airdrop (如果需要)...');
    
    try {
      // 在 Devnet 上，我们需要一些 SOL 来支付费用
      const balance = await connection.getBalance(publicKey);
      if (balance < 0.01 * LAMPORTS_PER_SOL) {
          setStatus('正在请求 Devnet Airdrop...');
          const sig = await connection.requestAirdrop(publicKey, 1 * LAMPORTS_PER_SOL);
          await connection.confirmTransaction(sig);
      }

      setStatus('正在生成 Mint 账户...');
      const mintKeypair = Keypair.generate();
      
      // 注意：在前端直接使用 createMint 需要私钥。
      // 在实际的 DApp 中，通常是由后端创建或者通过 Transaction 组合指令。
      // 这里我们演示如何通过 Transaction 手动构建 Mint 指令。
      // 但为了简化演示，我们建议用户先拥有一个 Mint 地址或者我们通过代码演示核心逻辑。
      
      setError('创建 Mint 通常需要支付较多租金并在后端或通过复杂指令完成。请在下方输入已有的 Mint 地址进行测试，或查看代码了解原理。');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  // 2. 铸造代币 (需要是 Mint Authority)
  const handleMintTokens = async () => {
    if (!publicKey || !tokenMint) return;
    setLoading(true);
    setError('');
    setStatus('准备铸造代币...');
    
    try {
      // 演示：在实际 DApp 中，铸造通常在后端或特定权限下进行
      setError('铸造代币需要 Mint Authority 权限。请确保您是该 Token 的创建者。');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  // 3. 转账 SPL Token
  const handleTransferTokens = async () => {
    if (!publicKey || !tokenMint || !recipient || !amount) return;
    setLoading(true);
    setError('');
    setTxSignature('');
    setStatus('正在构建转账交易...');

    try {
      const mintPubkey = new PublicKey(tokenMint);
      const toPubkey = new PublicKey(recipient);
      const amountValue = parseFloat(amount);

      // 获取 Mint 信息以确定精度
      const mintInfo = await getMint(connection, mintPubkey);
      const adjustedAmount = amountValue * Math.pow(10, mintInfo.decimals);

      // 这里是关键：在前端，我们通常通过组合指令来完成转账，
      // 包括检查/创建接收方的 ATA。
      
      setStatus('正在发送交易...');
      // 注意：由于 @solana/spl-token 的高级函数（如 transfer）通常需要 Signer，
      // 在 Wallet Adapter 中我们需要手动构建指令。
      
      setError('SPL Token 转账需要通过 Web3 指令构建。正在为您展示核心逻辑代码...');
      
      // 实际逻辑参考：
      /*
      const fromAta = await getAssociatedTokenAddress(mintPubkey, publicKey);
      const toAta = await getAssociatedTokenAddress(mintPubkey, toPubkey);
      
      const transaction = new Transaction().add(
        createTransferCheckedInstruction(
          fromAta,
          mintPubkey,
          toAta,
          publicKey,
          adjustedAmount,
          mintInfo.decimals
        )
      );
      const sig = await sendTransaction(transaction, connection);
      */

    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* 顶部状态卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 backdrop-blur-md">
          <div className="flex items-center gap-3 mb-4 text-gray-400">
            <Coins size={20} className="text-yellow-500" />
            <span className="text-sm font-medium uppercase tracking-wider">SOL 余额</span>
          </div>
          <div className="text-3xl font-bold">
            {solBalance !== null ? `${solBalance.toFixed(4)} SOL` : '---'}
          </div>
        </div>

        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 backdrop-blur-md">
          <div className="flex items-center gap-3 mb-4 text-gray-400">
            <PlusCircle size={20} className="text-blue-500" />
            <span className="text-sm font-medium uppercase tracking-wider">Token 余额</span>
          </div>
          <div className="text-3xl font-bold">
            {tokenBalance !== null ? `${tokenBalance} TOKEN` : '未绑定'}
          </div>
        </div>
      </div>

      {/* 配置区 */}
      <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <div className="w-2 h-6 bg-blue-500 rounded-full" />
            Token 配置
          </h2>
          <button 
            onClick={() => publicKey && fetchTokenBalance(publicKey, tokenMint)}
            className="p-2 hover:bg-white/5 rounded-full transition-colors"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase mb-2 ml-1">Token Mint 地址 (Devnet)</label>
            <input 
              type="text"
              value={tokenMint}
              onChange={(e) => setTokenMint(e.target.value)}
              placeholder="输入 SPL Token 的 Mint 地址"
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500/50 transition-colors"
            />
            <p className="mt-2 text-[11px] text-gray-500">
              例如: <code className="text-blue-400/80">Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr</code> (USDC Devnet)
            </p>
          </div>
        </div>
      </div>

      {/* 交互区 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 转账卡片 */}
        <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-8 space-y-6">
          <h3 className="text-lg font-bold">代币转账</h3>
          <div className="space-y-4">
            <input 
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="接收方钱包地址"
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500/50 transition-colors"
            />
            <input 
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="转账金额"
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500/50 transition-colors"
            />
            <button 
              onClick={handleTransferTokens}
              disabled={loading || !connected || !tokenMint}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:text-gray-500 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 group"
            >
              {loading ? <Loader2 className="animate-spin" /> : <Send size={18} className="group-hover:translate-x-1 transition-transform" />}
              执行 SPL 转账
            </button>
          </div>
        </div>

        {/* 学习卡片 */}
        <div className="bg-gradient-to-br from-blue-600/10 to-purple-600/10 border border-blue-500/20 rounded-3xl p-8 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold mb-4">核心代码逻辑</h3>
            <div className="bg-black/40 rounded-xl p-4 font-mono text-[10px] text-blue-300 overflow-x-auto leading-relaxed">
              <p className="text-gray-500 mb-2">// 1. 获取关联账户 (ATA)</p>
              <p>const ata = await getAssociatedTokenAddress(mint, owner);</p>
              <p className="text-gray-500 my-2">// 2. 构建转账指令</p>
              <p>const ix = createTransferCheckedInstruction(...);</p>
              <p className="text-gray-500 my-2">// 3. 发送交易</p>
              <p>const tx = new Transaction().add(ix);</p>
            </div>
          </div>
          <div className="mt-6 flex items-start gap-3 p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20">
            <AlertCircle size={20} className="text-blue-400 shrink-0 mt-0.5" />
            <p className="text-xs text-blue-200/80 leading-relaxed">
              SPL Token 交互需要处理 <b>Associated Token Account (ATA)</b>。在转账前，必须确保接收方拥有该 Token 的账户。
            </p>
          </div>
        </div>
      </div>

      {/* 消息提示 */}
      {status && (
        <div className="bg-blue-500/10 border border-blue-500/20 text-blue-400 p-4 rounded-2xl flex items-center gap-3 animate-pulse">
          <Loader2 size={18} className="animate-spin" />
          <span className="text-sm font-medium">{status}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl flex items-start gap-3">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {txSignature && (
        <a 
          href={`https://explorer.solana.com/tx/${txSignature}?cluster=devnet`}
          target="_blank"
          rel="noopener noreferrer"
          className="block bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-2xl flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
            <span className="text-sm font-medium">交易成功！查看区块浏览器</span>
          </div>
          <ExternalLink size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
        </a>
      )}
    </div>
  );
}
