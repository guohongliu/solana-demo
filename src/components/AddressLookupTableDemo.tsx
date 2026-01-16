'use client';

import { useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { 
  PublicKey, 
  AddressLookupTableProgram, 
  TransactionMessage, 
  VersionedTransaction,
  SystemProgram,
  Keypair,
  TransactionInstruction
} from '@solana/web3.js';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2, Table, Plus, Send, Info, Layers } from 'lucide-react';

export default function AddressLookupTableDemo() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const [loading, setLoading] = useState(false);
  const [lookupTableAddress, setLookupTableAddress] = useState<string>('');
  const [addresses, setAddresses] = useState<string>('');
  const [lutInfo, setLutInfo] = useState<any>(null);

  // 填充示例地址
  const fillSamples = () => {
    const samples = [
      "11111111111111111111111111111111", // System Program
      "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", // Token Program
      "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL", // Associated Token Program
      "SysvarRent111111111111111111111111111111111", // Rent Sysvar
      publicKey?.toString() || "" // Your own address
    ].filter(a => a !== "").join(", ");
    setAddresses(samples);
  };

  // 1. 创建地址查找表
  const handleCreateLUT = async () => {
    if (!publicKey) return;
    try {
      setLoading(true);
      const slot = await connection.getSlot();

      // 创建创建指令
      const [createInstruction, lookupTableInstAddress] =
        AddressLookupTableProgram.createLookupTable({
          authority: publicKey,
          payer: publicKey,
          recentSlot: slot,
        });

      const {
        context: { slot: minContextSlot },
        value: { blockhash, lastValidBlockHeight },
      } = await connection.getLatestBlockhashAndContext();

      const messageV0 = new TransactionMessage({
        payerKey: publicKey,
        recentBlockhash: blockhash,
        instructions: [createInstruction],
      }).compileToV0Message();

      const transaction = new VersionedTransaction(messageV0);
      
      // 使用 sendTransaction 时添加 skipPreflight: true，
      // 因为某些钱包插件对 V0 交易的本地预检支持不佳，可能会导致 "Unexpected error"
      const signature = await sendTransaction(transaction, connection, {
        skipPreflight: true,
        maxRetries: 3
      });

      await connection.confirmTransaction({ blockhash, lastValidBlockHeight, signature });
      
      setLookupTableAddress(lookupTableInstAddress.toString());
      toast.success("地址查找表已创建！");
      console.log("LUT 地址:", lookupTableInstAddress.toString());
    } catch (error: any) {
      console.error("创建 LUT 错误:", error);
      toast.error("创建 LUT 失败: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 2. 扩展查找表 (添加地址)
  const handleExtendLUT = async () => {
    if (!publicKey || !lookupTableAddress) return;
    try {
      setLoading(true);
      const lutPublicKey = new PublicKey(lookupTableAddress);
      
      // 解析输入的地址列表
      const addressList = addresses.split(',').map(a => a.trim()).filter(a => a !== '');
      if (addressList.length === 0) {
        toast.error("请至少输入一个地址");
        return;
      }
      
      const pubkeys = addressList.map(a => new PublicKey(a));

      const extendInstruction = AddressLookupTableProgram.extendLookupTable({
        payer: publicKey,
        authority: publicKey,
        lookupTable: lutPublicKey,
        addresses: pubkeys,
      });

      const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
      const messageV0 = new TransactionMessage({
        payerKey: publicKey,
        recentBlockhash: blockhash,
        instructions: [extendInstruction],
      }).compileToV0Message();

      const transaction = new VersionedTransaction(messageV0);
      const signature = await sendTransaction(transaction, connection);

      await connection.confirmTransaction({ blockhash, lastValidBlockHeight, signature });
      
      toast.success(`成功向查找表添加了 ${pubkeys.length} 个地址`);
      setAddresses('');
      await fetchLUTInfo();
    } catch (error: any) {
      console.error("扩展 LUT 错误:", error);
      toast.error("扩展 LUT 失败: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 3. 获取查找表信息
  const fetchLUTInfo = async () => {
    if (!lookupTableAddress) return;
    try {
      const lutPublicKey = new PublicKey(lookupTableAddress);
      const lookupTableAccount = await connection.getAddressLookupTable(lutPublicKey);
      
      if (lookupTableAccount.value) {
        setLutInfo(lookupTableAccount.value);
        console.log("LUT 数据:", lookupTableAccount.value);
      } else {
        toast.error("未找到查找表账户");
      }
    } catch (error: any) {
      console.error("获取 LUT 信息错误:", error);
    }
  };

  // 4. 使用查找表发送 V0 交易
  const handleSendV0Transaction = async () => {
    if (!publicKey || !lutInfo || lutInfo.state.addresses.length === 0) {
      toast.error("查找表必须至少包含一个地址才能测试 V0 交易");
      return;
    }

    try {
      setLoading(true);
      const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();

      // 创建一个简单的转账指令，但引用 LUT 中的地址
      // 这里我们向 LUT 中的第一个地址转账 0.001 SOL
      const destination = lutInfo.state.addresses[0];
      
      const transferInstruction = SystemProgram.transfer({
        fromPubkey: publicKey,
        toPubkey: destination,
        lamports: 1000000, // 0.001 SOL
      });

      // 编译 V0 消息，包含查找表
      const messageV0 = new TransactionMessage({
        payerKey: publicKey,
        recentBlockhash: blockhash,
        instructions: [transferInstruction],
      }).compileToV0Message([lutInfo]); // 传入查找表

      const transaction = new VersionedTransaction(messageV0);
      
      // 使用 sendTransaction 时添加 skipPreflight: true，
      // 因为某些钱包插件对 V0 交易的本地预检支持不佳，可能会导致 "Unexpected error"
      const signature = await sendTransaction(transaction, connection, {
        skipPreflight: true,
        maxRetries: 3
      });

      await connection.confirmTransaction({ blockhash, lastValidBlockHeight, signature });
      
      toast.success("已成功发送使用 LUT 的 V0 交易！");
      console.log("V0 交易签名:", signature);
    } catch (error: any) {
      console.error("发送 V0 交易错误:", error);
      toast.error("发送 V0 交易失败: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* 头部说明 */}
      <div className="p-6 rounded-2xl bg-blue-500/10 border border-blue-500/20 backdrop-blur-md">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-2">
          <Info className="text-blue-400" />
          什么是地址查找表 (ALTs)？
        </h2>
        <p className="text-gray-400 text-sm leading-relaxed">
          ALTs 允许一个交易在单个账户中引用多达 256 个地址，从而极大地减小交易体积，
          并突破 Solana 原有的 1232 字节限制。它们是实现 <span className="text-blue-300 font-semibold">版本化交易 (V0)</span> 的核心。
        </p>
      </div>

      {/* 步骤 1: 创建 */}
      <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Table className="text-purple-400" />
          第一步：创建查找表 (Lookup Table)
        </h3>
        <p className="text-sm text-gray-500">首先，在链上创建一个新的空查找表账户。</p>
        <Button 
          onClick={handleCreateLUT} 
          disabled={loading || !publicKey}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600"
        >
          {loading ? <Loader2 className="animate-spin mr-2" /> : <Plus size={18} className="mr-2" />}
          创建新查找表
        </Button>
        {lookupTableAddress && (
          <div className="p-3 rounded-lg bg-black/40 border border-white/5">
            <p className="text-xs text-gray-500 mb-1">查找表地址：</p>
            <p className="text-xs font-mono text-purple-300 break-all">{lookupTableAddress}</p>
          </div>
        )}
      </div>

      {/* 步骤 2: 扩展 */}
      <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Plus className="text-green-400" />
          第二步：扩展查找表 (添加地址)
        </h3>
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-500">向你的表格中添加地址。你最多可以添加 256 个地址。</p>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={fillSamples}
            className="text-xs text-green-400 hover:text-green-300 hover:bg-green-500/10"
          >
            使用示例地址
          </Button>
        </div>
        <div className="space-y-2">
          <Input 
            placeholder="查找表地址 (若已执行第一步则自动填充)"
            value={lookupTableAddress}
            onChange={(e) => setLookupTableAddress(e.target.value)}
            className="bg-black/20 font-mono text-xs"
          />
          <textarea 
            placeholder="输入地址，用逗号分隔 (例如: Addr1, Addr2...)"
            value={addresses}
            onChange={(e) => setAddresses(e.target.value)}
            className="w-full h-24 bg-black/20 border border-white/10 rounded-lg p-3 text-xs font-mono text-gray-300 focus:outline-none focus:ring-1 focus:ring-green-500"
          />
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={handleExtendLUT} 
            disabled={loading || !lookupTableAddress || !addresses}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            {loading ? <Loader2 className="animate-spin mr-2" /> : <Layers size={18} className="mr-2" />}
            扩展查找表
          </Button>
          <Button 
            onClick={fetchLUTInfo} 
            variant="outline"
            disabled={!lookupTableAddress}
            className="border-white/10 text-white"
          >
            刷新信息
          </Button>
        </div>

        {lutInfo && (
          <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/10 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500">权限所有者 (Authority):</span>
              <span className="text-gray-300 font-mono">{lutInfo.state.authority?.toString().slice(0, 8)}...</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500">已存地址数量:</span>
              <span className="text-green-400 font-bold">{lutInfo.state.addresses.length}</span>
            </div>
            <div className="mt-2 max-h-32 overflow-y-auto space-y-1">
              {lutInfo.state.addresses.map((addr: any, i: number) => (
                <div key={i} className="text-[10px] font-mono text-gray-500 bg-black/20 p-1 rounded">
                  [{i}] {addr.toString()}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 步骤 3: 测试交易 */}
      <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Send className="text-blue-400" />
          第三步：发送 V0 交易
        </h3>
        <p className="text-sm text-gray-500">
          发送一个使用查找表压缩地址的交易。 
          这将向你查找表中的第一个地址转账 0.001 SOL。
        </p>
        <Button 
          onClick={handleSendV0Transaction} 
          disabled={loading || !lutInfo || lutInfo.state.addresses.length === 0}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          {loading ? <Loader2 className="animate-spin mr-2" /> : <Send size={18} className="mr-2" />}
          发送 V0 交易 (0.001 SOL)
        </Button>
      </div>
    </div>
  );
}
