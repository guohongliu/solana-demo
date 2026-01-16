'use client';

import { useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram, Keypair } from '@solana/web3.js';
import { Program, Idl, BN, AnchorProvider, utils } from '@coral-xyz/anchor';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2, Coins, Globe, Image as ImageIcon } from 'lucide-react';

const PROGRAM_ID = new PublicKey("4KTizS5xJhQFoXQZvJispLWs6Liv8kGuvwQ81q1UhU26");

const IDL = {
  "address": "4KTizS5xJhQFoXQZvJispLWs6Liv8kGuvwQ81q1UhU26",
  "metadata": {
    "name": "token_manager",
    "version": "0.1.0",
    "spec": "0.1.0"
  },
  "instructions": [
    {
      "name": "mintToken",
      "discriminator": [172, 137, 183, 14, 207, 110, 234, 56],
      "accounts": [
        { "name": "payer", "writable": true, "signer": true },
        { "name": "mint", "writable": true, "signer": true },
        { "name": "metadata", "writable": true, "signer": false },
        { "name": "system_program", "address": "11111111111111111111111111111111" },
        { "name": "token_program", "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" },
        { "name": "rent", "address": "SysvarRent111111111111111111111111111111111" }
      ],
      "args": [
        { "name": "decimals", "type": "u8" },
        { "name": "amount", "type": "u64" },
        { "name": "name", "type": "string" },
        { "name": "symbol", "type": "string" },
        { "name": "icon", "type": "string" },
        { "name": "home", "type": "string" }
      ]
    }
  ],
  "accounts": [
    {
      "name": "TokenMetadata",
      "discriminator": [237, 215, 132, 182, 24, 127, 175, 173]
    }
  ],
  "types": [
    {
      "name": "TokenMetadata",
      "type": {
        "kind": "struct",
        "fields": [
          { "name": "owner", "type": "pubkey" },
          { "name": "mint", "type": "pubkey" },
          { "name": "name", "type": "string" },
          { "name": "symbol", "type": "string" },
          { "name": "icon", "type": "string" },
          { "name": "home", "type": "string" }
        ]
      }
    }
  ],
  "errors": []
};

export default function TokenManager() {
  const { connection } = useConnection();
  const { publicKey, signTransaction, signAllTransactions } = useWallet();
  const [mintLoading, setMintLoading] = useState(false);
  const [queryLoading, setQueryLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    symbol: '',
    icon: '',
    home: '',
    decimals: '9',
    amount: '1000'
  });

  const [createdToken, setCreatedToken] = useState<{
    mint: string;
    name: string;
    symbol: string;
    icon: string;
    home: string;
  } | null>(null);

  const getProvider = () => {
    if (!publicKey || !signTransaction || !signAllTransactions) return null;
    return new AnchorProvider(
      connection,
      { publicKey, signTransaction, signAllTransactions },
      { preflightCommitment: 'processed' }
    );
  };

  const getMetadataPDA = (mint: PublicKey) => {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("token_metadata"), mint.toBuffer()],
      PROGRAM_ID
    )[0];
  };

  const handleCreateToken = async () => {
    if (!publicKey) return;
    const provider = getProvider();
    if (!provider) return;

    try {
      setMintLoading(true);
      console.log("Starting token creation...");
      const program = new Program(IDL as any, provider);
      
      const mintKeypair = Keypair.generate();
      console.log("Generated mint:", mintKeypair.publicKey.toString());

      const metadataPDA = getMetadataPDA(mintKeypair.publicKey);
      console.log("Metadata PDA:", metadataPDA.toString());
      
      const decimals = parseInt(formData.decimals);
      const amountVal = parseInt(formData.amount) * Math.pow(10, decimals);
      const amount = new BN(amountVal);
      console.log("Amount BN:", amount.toString());

      const tx = await program.methods
        .mintToken(
          decimals,
          amount,
          formData.name,
          formData.symbol,
          formData.icon,
          formData.home
        )
        .accounts({
          payer: publicKey,
          mint: mintKeypair.publicKey,
          metadata: metadataPDA,
          systemProgram: SystemProgram.programId,
          tokenProgram: TOKEN_PROGRAM_ID,
          rent: new PublicKey("SysvarRent111111111111111111111111111111111"),
        } as any)
        .signers([mintKeypair])
        .rpc();

      toast.success("Token created successfully!");
      console.log("Tx signature:", tx);

      setCreatedToken({
        mint: mintKeypair.publicKey.toString(),
        name: formData.name,
        symbol: formData.symbol,
        icon: formData.icon,
        home: formData.home
      });

    } catch (error: any) {
      console.error("Error creating token:", error);
      if (error.logs) {
        console.error("Transaction logs:", error.logs);
      }
      toast.error("Failed to create token: " + (error.message || "Unknown error"));
    } finally {
      setMintLoading(false);
    }
  };

  const [queryMint, setQueryMint] = useState('');
  const [queriedMetadata, setQueriedMetadata] = useState<any>(null);

  const handleQuery = async () => {
    if (!queryMint) return;
    const provider = getProvider();
    if (!provider) return;

    try {
      setQueryLoading(true);
      const program = new Program(IDL as any, provider);
      const mintPubkey = new PublicKey(queryMint);
      const metadataPDA = getMetadataPDA(mintPubkey);

      const account = await program.account.tokenMetadata.fetch(metadataPDA);
      setQueriedMetadata(account);
      toast.success("Metadata found!");
    } catch (error) {
      console.error("Error fetching metadata:", error);
      toast.error("Metadata not found");
      setQueriedMetadata(null);
    } finally {
      setQueryLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4 p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Coins className="text-purple-400" />
          Create New Token
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            placeholder="Token Name"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
            className="bg-black/20"
          />
          <Input
            placeholder="Symbol (e.g. BTC)"
            value={formData.symbol}
            onChange={e => setFormData({...formData, symbol: e.target.value})}
            className="bg-black/20"
          />
          <Input
            placeholder="Icon URL"
            value={formData.icon}
            onChange={e => setFormData({...formData, icon: e.target.value})}
            className="bg-black/20"
          />
          <Input
            placeholder="Home URL"
            value={formData.home}
            onChange={e => setFormData({...formData, home: e.target.value})}
            className="bg-black/20"
          />
          <Input
            type="number"
            placeholder="Decimals (default 9)"
            value={formData.decimals}
            onChange={e => setFormData({...formData, decimals: e.target.value})}
            className="bg-black/20"
          />
          <Input
            type="number"
            placeholder="Initial Supply"
            value={formData.amount}
            onChange={e => setFormData({...formData, amount: e.target.value})}
            className="bg-black/20"
          />
        </div>

        <Button 
          onClick={handleCreateToken} 
          disabled={mintLoading || !formData.name || !formData.symbol}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
        >
          {mintLoading ? <Loader2 className="animate-spin" /> : "Mint & Register Token"}
        </Button>

        {createdToken && (
          <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 mt-4">
            <h3 className="text-purple-300 font-semibold mb-2">Token Created!</h3>
            <div className="text-sm space-y-1 text-gray-300">
              <p>Mint: <span className="font-mono text-purple-200">{createdToken.mint}</span></p>
              <p>Name: {createdToken.name} ({createdToken.symbol})</p>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4 p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Globe className="text-blue-400" />
          Query Metadata
        </h2>
        
        <div className="flex gap-2">
          <Input
            placeholder="Enter Mint Address"
            value={queryMint}
            onChange={e => setQueryMint(e.target.value)}
            className="bg-black/20 font-mono"
          />
          <Button onClick={handleQuery} disabled={queryLoading || !queryMint} className="bg-blue-600">
            {queryLoading ? <Loader2 className="animate-spin w-4 h-4" /> : "Query"}
          </Button>
        </div>

        {queriedMetadata && (
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 mt-4 space-y-3">
            <div className="flex items-center gap-4">
              {queriedMetadata.icon && (
                <img src={queriedMetadata.icon} alt="Icon" className="w-12 h-12 rounded-full bg-black/40" />
              )}
              <div>
                <h3 className="text-lg font-bold text-white">{queriedMetadata.name}</h3>
                <p className="text-blue-300">{queriedMetadata.symbol}</p>
              </div>
            </div>
            {queriedMetadata.home && (
              <a href={queriedMetadata.home} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline flex items-center gap-1">
                <Globe size={14} /> Website
              </a>
            )}
            <p className="text-xs text-gray-500 font-mono">Owner: {queriedMetadata.owner.toString()}</p>
          </div>
        )}
      </div>
    </div>
  );
}
