'use client';

import { ReactNode, useMemo } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import {
    WalletModalProvider,
    WalletDisconnectButton,
    WalletMultiButton
} from '@solana/wallet-adapter-react-ui';
import { clusterApiUrl } from '@solana/web3.js';
import {PhantomWalletAdapter} from '@solana/wallet-adapter-phantom';

// 引入默认样式
import '@solana/wallet-adapter-react-ui/styles.css';


export const SolanaProvider = ({ children }: { children: ReactNode }) => {
  // 设置网络，这里默认使用 Devnet
  const network = WalletAdapterNetwork.Devnet;

  // 你也可以设置自定义的 RPC 节点
  const endpoint = useMemo(() => clusterApiUrl(network), [network]);

  const wallets = useMemo(
    () => [new PhantomWalletAdapter(),], // 这里可以添加特定的钱包适配器，不填则支持大多数标准钱包
    [network]
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          {children}
          </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
};
