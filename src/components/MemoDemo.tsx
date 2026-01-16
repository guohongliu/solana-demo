'use client';

import { useState, useEffect, useCallback } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import { Program, AnchorProvider, Idl, BN } from '@coral-xyz/anchor';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Send, Edit2, Trash2, RefreshCw, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

// 极简 IDL，用于前端交互
const MEMO_IDL = {
  "address": "CUzERERo5V7hj8Wu7BW9oUyYG1hCUUdn7qvrmjeJS148",
  "metadata": {
    "name": "memo",
    "version": "0.1.0",
    "spec": "0.1.0"
  },
  "instructions": [
    {
      "name": "initialize",
      "discriminator": [175, 175, 109, 31, 13, 152, 155, 237],
      "accounts": [
        { "name": "memo", "writable": true, "pda": { "seeds": [{ "kind": "const", "value": [109, 101, 109, 111] }, { "kind": "account", "path": "user" }] } },
        { "name": "user", "writable": true, "signer": true },
        { "name": "system_program", "address": "11111111111111111111111111111111" }
      ],
      "args": [{ "name": "content", "type": "string" }]
    },
    {
      "name": "update",
      "discriminator": [219, 200, 88, 176, 158, 63, 253, 127],
      "accounts": [
        { "name": "memo", "writable": true, "pda": { "seeds": [{ "kind": "const", "value": [109, 101, 109, 111] }, { "kind": "account", "path": "owner" }] } },
        { "name": "owner", "writable": true, "signer": true }
      ],
      "args": [{ "name": "new_content", "type": "string" }]
    },
    {
      "name": "delete",
      "discriminator": [165, 204, 60, 98, 134, 15, 83, 134],
      "accounts": [
        { "name": "memo", "writable": true, "pda": { "seeds": [{ "kind": "const", "value": [109, 101, 109, 111] }, { "kind": "account", "path": "owner" }] } },
        { "name": "owner", "writable": true, "signer": true }
      ],
      "args": []
    }
  ],
  "accounts": [
    {
      "name": "MemoState",
      "discriminator": [17, 136, 150, 147, 254, 47, 14, 174]
    }
  ],
  "types": [
    {
      "name": "MemoState",
      "type": {
        "kind": "struct",
        "fields": [
          { "name": "owner", "type": "pubkey" },
          { "name": "content", "type": "string" },
          { "name": "bump", "type": "u8" }
        ]
      }
    }
  ]
} as any;

const PROGRAM_ID = new PublicKey("CUzERERo5V7hj8Wu7BW9oUyYG1hCUUdn7qvrmjeJS148");

export default function MemoDemo() {
  const { connection } = useConnection();
  const { publicKey, wallet, signTransaction, signAllTransactions } = useWallet();
  
  const [memoContent, setMemoContent] = useState<string>('');
  const [currentMemo, setCurrentMemo] = useState<{ content: string, owner: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  // 获取 PDA 地址
  const getMemoPDA = useCallback(async () => {
    if (!publicKey) return null;
    const [pda] = PublicKey.findProgramAddressSync(
      [Buffer.from("memo"), publicKey.toBuffer()],
      PROGRAM_ID
    );
    return pda;
  }, [publicKey]);

  // 获取备忘录状态
  const fetchMemo = useCallback(async () => {
    if (!publicKey) return;
    setFetching(true);
    try {
      const pda = await getMemoPDA();
      if (!pda) return;

      const provider = new AnchorProvider(
        connection, 
        {
          publicKey: publicKey,
          signTransaction: signTransaction || (async (tx) => tx),
          signAllTransactions: signAllTransactions || (async (txs) => txs),
        } as any, 
        AnchorProvider.defaultOptions()
      );
      const program = new Program(MEMO_IDL, provider);
      
      const account = await program.account.memoState.fetch(pda);
      setCurrentMemo({
        content: account.content as string,
        owner: account.owner.toString(),
      });
    } catch (e) {
      console.log('尚未创建备忘录或获取失败:', e);
      setCurrentMemo(null);
    } finally {
      setFetching(false);
    }
  }, [connection, publicKey, wallet, getMemoPDA]);

  useEffect(() => {
    if (publicKey) {
      fetchMemo();
    } else {
      setCurrentMemo(null);
    }
  }, [publicKey, fetchMemo]);

  // 初始化备忘录
  const handleInitialize = async () => {
    if (!publicKey || !memoContent) return;
    setLoading(true);
    try {
      const provider = new AnchorProvider(
        connection, 
        {
          publicKey: publicKey,
          signTransaction: signTransaction || (async (tx) => tx),
          signAllTransactions: signAllTransactions || (async (txs) => txs),
        } as any, 
        AnchorProvider.defaultOptions()
      );
      const program = new Program(MEMO_IDL, provider);
      
      const tx = await program.methods
        .initialize(memoContent)
        .accounts({
          user: publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();
      
      toast.success('备忘录创建成功！');
      await fetchMemo();
      setMemoContent('');
    } catch (e: any) {
      console.error('创建失败:', e);
      toast.error('创建失败: ' + (e.message || '未知错误'));
    } finally {
      setLoading(false);
    }
  };

  // 更新备忘录
  const handleUpdate = async () => {
    if (!publicKey || !memoContent) return;
    setLoading(true);
    try {
      const provider = new AnchorProvider(
        connection, 
        {
          publicKey: publicKey,
          signTransaction: signTransaction || (async (tx) => tx),
          signAllTransactions: signAllTransactions || (async (txs) => txs),
        } as any, 
        AnchorProvider.defaultOptions()
      );
      const program = new Program(MEMO_IDL, provider);
      
      const tx = await program.methods
        .update(memoContent)
        .accounts({
          owner: publicKey,
        })
        .rpc();
      
      toast.success('备忘录更新成功！');
      await fetchMemo();
      setMemoContent('');
    } catch (e: any) {
      console.error('更新失败:', e);
      toast.error('更新失败: ' + (e.message || '权限不足'));
    } finally {
      setLoading(false);
    }
  };

  // 删除备忘录
  const handleDelete = async () => {
    if (!publicKey) return;
    setLoading(true);
    try {
      const provider = new AnchorProvider(
        connection, 
        {
          publicKey: publicKey,
          signTransaction: signTransaction || (async (tx) => tx),
          signAllTransactions: signAllTransactions || (async (txs) => txs),
        } as any, 
        AnchorProvider.defaultOptions()
      );
      const program = new Program(MEMO_IDL, provider);
      
      const tx = await program.methods
        .delete()
        .accounts({
          owner: publicKey,
        })
        .rpc();
      
      toast.success('备忘录已删除！');
      setCurrentMemo(null);
    } catch (e: any) {
      console.error('删除失败:', e);
      toast.error('删除失败: ' + (e.message || '权限不足'));
    } finally {
      setLoading(false);
    }
  };

  if (!publicKey) {
    return (
      <Card className="bg-white/[0.02] border-white/5 backdrop-blur-md">
        <CardContent className="pt-6 text-center text-gray-400">
          请先连接钱包以使用备忘录功能
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/[0.02] border-white/5 backdrop-blur-md overflow-hidden">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-green-500" />
                链上备忘录
              </CardTitle>
              <CardDescription className="text-gray-400">
                数据永久存储在 Solana 链上，仅所有者可修改
              </CardDescription>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={fetchMemo} 
              disabled={fetching}
              className="text-gray-400 hover:text-white"
            >
              <RefreshCw className={`w-4 h-4 ${fetching ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {currentMemo ? (
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
              <div className="text-xs text-gray-500 flex justify-between">
                <span>当前存储内容:</span>
                <span className="font-mono">{currentMemo.owner.slice(0, 4)}...{currentMemo.owner.slice(-4)} (所有者)</span>
              </div>
              <p className="text-white text-lg break-all">{currentMemo.content}</p>
            </div>
          ) : (
            <div className="p-8 text-center border-2 border-dashed border-white/5 rounded-2xl text-gray-500">
              {fetching ? '正在查询...' : '尚未在链上创建备忘录'}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm text-gray-400">
              {currentMemo ? '修改内容' : '新内容'}
            </label>
            <div className="flex gap-2">
              <Input
                placeholder="输入备忘录内容..."
                value={memoContent}
                onChange={(e) => setMemoContent(e.target.value)}
                className="bg-white/[0.05] border-white/10 text-white"
                disabled={loading}
              />
              {!currentMemo ? (
                <Button 
                  onClick={handleInitialize} 
                  disabled={loading || !memoContent}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                  创建
                </Button>
              ) : (
                <Button 
                  onClick={handleUpdate} 
                  disabled={loading || !memoContent}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Edit2 className="w-4 h-4 mr-2" />}
                  修改
                </Button>
              )}
            </div>
          </div>

          {currentMemo && (
            <div className="pt-2">
              <Button 
                variant="destructive" 
                onClick={handleDelete}
                disabled={loading}
                className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />}
                永久删除并取回租金 (Rent)
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 text-sm text-blue-400 flex gap-3">
        <ShieldCheck className="w-5 h-5 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium">安全提示</p>
          <ul className="list-disc list-inside opacity-80 space-y-1">
            <li>该程序使用 PDA (Program Derived Address) 存储，每个钱包地址对应唯一的存储空间。</li>
            <li>合约层实现了 <code>has_one = owner</code> 校验，确保只有创建者能修改或删除。</li>
            <li>删除操作会关闭链上账户并退还所有押金 (Rent)。</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
