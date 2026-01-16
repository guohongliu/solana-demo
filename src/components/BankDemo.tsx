'use client';

import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import { AnchorProvider, Program, BN, Idl } from '@coral-xyz/anchor';
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Loader2, RefreshCw, ArrowRight, ArrowDown, ArrowUp } from 'lucide-react';
import { cn } from '@/lib/utils';

// 手动定义 IDL
const BANK_IDL = {
  "address": "3Sm4LchExVWyWXSqW66Ncbryq5qDKgrgPvqxhhsiajNQ",
  "metadata": {
    "name": "bank",
    "version": "0.1.0",
    "spec": "0.1.0"
  },
  "instructions": [
    {
      "name": "initialize",
      "discriminator": [175, 175, 109, 31, 13, 152, 155, 237],
      "accounts": [
        {
          "name": "bank_account",
          "writable": true,
          "pda": {
            "seeds": [
              { "kind": "const", "value": [98, 97, 110, 107, 95, 97, 99, 99, 111, 117, 110, 116] }, // "bank_account"
              { "kind": "account", "path": "owner" }
            ]
          }
        },
        { "name": "owner", "writable": true, "signer": true },
        { "name": "system_program", "address": "11111111111111111111111111111111" }
      ],
      "args": []
    },
    {
      "name": "deposit",
      "discriminator": [242, 35, 198, 137, 82, 225, 242, 182],
      "accounts": [
        {
          "name": "bank_account",
          "writable": true,
          "pda": {
            "seeds": [
              { "kind": "const", "value": [98, 97, 110, 107, 95, 97, 99, 99, 111, 117, 110, 116] },
              { "kind": "account", "path": "owner" }
            ]
          }
        },
        { "name": "owner", "writable": true, "signer": true },
        { "name": "system_program", "address": "11111111111111111111111111111111" }
      ],
      "args": [{ "name": "amount", "type": "u64" }]
    },
    {
      "name": "withdraw",
      "discriminator": [183, 18, 70, 156, 148, 109, 161, 34],
      "accounts": [
        {
          "name": "bank_account",
          "writable": true,
          "pda": {
            "seeds": [
              { "kind": "const", "value": [98, 97, 110, 107, 95, 97, 99, 99, 111, 117, 110, 116] },
              { "kind": "account", "path": "owner" }
            ]
          }
        },
        { "name": "owner", "writable": true, "signer": true },
        { "name": "system_program", "address": "11111111111111111111111111111111" }
      ],
      "args": [{ "name": "amount", "type": "u64" }]
    }
  ],
  "accounts": [
    {
      "name": "BankAccount",
      "discriminator": [43, 1, 157, 150, 152, 181, 247, 246]
    }
  ],
  "types": [
    {
      "name": "BankAccount",
      "type": {
        "kind": "struct",
        "fields": [
          { "name": "owner", "type": "pubkey" },
          { "name": "balance", "type": "u64" }
        ]
      }
    }
  ]
};

const PROGRAM_ID = new PublicKey(BANK_IDL.address);

export default function BankDemo() {
  const { connection } = useConnection();
  const { publicKey, signTransaction, signAllTransactions } = useWallet();
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);

  // 获取 Provider
  const getProvider = useCallback(() => {
    if (!publicKey || !signTransaction || !signAllTransactions) return null;
    return new AnchorProvider(
      connection,
      {
        publicKey,
        signTransaction,
        signAllTransactions,
      } as any,
      AnchorProvider.defaultOptions()
    );
  }, [connection, publicKey, signTransaction, signAllTransactions]);

  // 获取银行账户 PDA
  const getBankAccountPDA = useCallback((userKey: PublicKey) => {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("bank_account"), userKey.toBuffer()],
      PROGRAM_ID
    )[0];
  }, []);

  // 刷新状态
  const fetchState = useCallback(async () => {
    if (!publicKey) return;
    const provider = getProvider();
    if (!provider) return;

    try {
      setLoading(true);
      const program = new Program(BANK_IDL as Idl, provider);
      const pda = getBankAccountPDA(publicKey);
      
      try {
        const account = await program.account.bankAccount.fetch(pda);
        // @ts-ignore
        setBalance(account.balance.toNumber() / 1e9); // Lamports -> SOL
        setIsInitialized(true);
      } catch (e) {
        // 账户不存在
        setIsInitialized(false);
        setBalance(null);
      }
    } catch (error) {
      console.error("Error fetching state:", error);
    } finally {
      setLoading(false);
    }
  }, [publicKey, getProvider, getBankAccountPDA]);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  // 初始化账户
  const handleInitialize = async () => {
    if (!publicKey) return;
    const provider = getProvider();
    if (!provider) return;

    try {
      setLoading(true);
      const program = new Program(BANK_IDL as Idl, provider);
      const pda = getBankAccountPDA(publicKey);

      const tx = await program.methods
        .initialize()
        .accounts({
          bankAccount: pda,
          owner: publicKey,
          systemProgram: SystemProgram.programId,
        } as any)
        .rpc();

      toast.success("银行账户初始化成功!");
      console.log("Initialize tx:", tx);
      await fetchState();
    } catch (error) {
      console.error("Initialize failed:", error);
      toast.error("初始化失败: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  // 存款
  const handleDeposit = async () => {
    if (!publicKey || !depositAmount) return;
    const provider = getProvider();
    if (!provider) return;

    try {
      setLoading(true);
      const program = new Program(BANK_IDL as Idl, provider);
      const pda = getBankAccountPDA(publicKey);
      const lamports = new BN(parseFloat(depositAmount) * 1e9);

      const tx = await program.methods
        .deposit(lamports)
        .accounts({
          bankAccount: pda,
          owner: publicKey,
          systemProgram: SystemProgram.programId,
        } as any)
        .rpc();

      toast.success(`存款 ${depositAmount} SOL 成功!`);
      console.log("Deposit tx:", tx);
      setDepositAmount('');
      await fetchState();
    } catch (error) {
      console.error("Deposit failed:", error);
      toast.error("存款失败: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  // 提款
  const handleWithdraw = async () => {
    if (!publicKey || !withdrawAmount) return;
    
    const amountVal = parseFloat(withdrawAmount);
    if (balance !== null && amountVal > balance) {
      toast.error("余额不足，无法提款");
      return;
    }

    const provider = getProvider();
    if (!provider) return;

    try {
      setLoading(true);
      const program = new Program(BANK_IDL as Idl, provider);
      const pda = getBankAccountPDA(publicKey);
      const lamports = new BN(Math.floor(amountVal * 1e9)); // 使用 Math.floor 确保整数

      const tx = await program.methods
        .withdraw(lamports)
        .accounts({
          bankAccount: pda,
          owner: publicKey,
          systemProgram: SystemProgram.programId,
        } as any)
        .rpc();

      toast.success(`提款 ${withdrawAmount} SOL 成功!`);
      console.log("Withdraw tx:", tx);
      setWithdrawAmount('');
      await fetchState();
    } catch (error) {
      console.error("Withdraw failed:", error);
      toast.error("提款失败: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (!publicKey) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-gray-300">请先连接钱包</h2>
        <p className="text-gray-500 mt-2">连接钱包以访问您的资金账户</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 账户状态卡片 */}
      <Card className="p-8 bg-black/40 border-white/10 backdrop-blur-xl relative overflow-hidden group">
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-all duration-500" />
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">我的资金账户</h2>
              <p className="text-sm text-gray-400 font-mono">
                {getBankAccountPDA(publicKey).toBase58().slice(0, 8)}...
                {getBankAccountPDA(publicKey).toBase58().slice(-8)}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={fetchState}
              className="hover:bg-white/10"
              disabled={loading}
            >
              <RefreshCw className={cn("w-5 h-5 text-gray-400", loading && "animate-spin")} />
            </Button>
          </div>

          {!isInitialized ? (
            <div className="text-center py-8">
              <p className="text-gray-400 mb-6">您尚未创建资金账户</p>
              <Button 
                onClick={handleInitialize} 
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-500 text-white min-w-[200px]"
              >
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                初始化账户
              </Button>
            </div>
          ) : (
            <div>
              <div className="mb-8">
                <p className="text-sm text-gray-400 mb-1">当前余额</p>
                <div className="text-4xl font-bold text-white font-mono">
                  {balance?.toFixed(4)} <span className="text-xl text-blue-400">SOL</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 存款卡片 */}
                <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/10 space-y-3">
                  <div className="flex items-center gap-2 text-green-400 font-medium">
                    <ArrowDown size={18} />
                    <span>存入资金</span>
                  </div>
                  <div className="flex gap-2">
                    <Input 
                      type="number" 
                      placeholder="0.0" 
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      className="bg-black/20 border-green-500/20 focus:border-green-500/50"
                    />
                    <Button 
                      onClick={handleDeposit}
                      disabled={loading || !depositAmount}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      {loading ? <Loader2 className="animate-spin" /> : "存入"}
                    </Button>
                  </div>
                </div>

                {/* 提款卡片 */}
                <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 space-y-3">
                  <div className="flex items-center gap-2 text-red-400 font-medium">
                    <ArrowUp size={18} />
                    <span>提取资金</span>
                  </div>
                  <div className="flex gap-2">
                    <Input 
                      type="number" 
                      placeholder="0.0" 
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="bg-black/20 border-red-500/20 focus:border-red-500/50"
                    />
                    <Button 
                      onClick={handleWithdraw}
                      disabled={loading || !withdrawAmount}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      {loading ? <Loader2 className="animate-spin" /> : "提取"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>
      
      <div className="text-center text-sm text-gray-500">
        <p>资金安全存储在程序派生账户 (PDA) 中，仅拥有者可提取。</p>
      </div>
    </div>
  );
}
