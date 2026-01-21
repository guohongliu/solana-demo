# Solana Dev Mentor

这是一个基于 Next.js 15 和 Solana Web3.js 构建的交互式 Solana 开发示例平台。

## 项目简介

本项目旨在通过一系列实际的代码示例，帮助开发者快速掌握 Solana 区块链的基础知识、SPL Token 操作以及 Anchor 智能合约的交互。

---

## 已有 Demo 罗列

### 基础入门
- **Solana Wallet Demo**: 
  - **功能**: 连接您的 Solana 钱包，支持余额查询、Devnet 转账等基础链上操作。
  - **知识点**: `@solana/wallet-adapter-react`, `connection.getBalance`, `SystemProgram.transfer`.

### SPL Token 进阶
- **SPL Token Demo**: 
  - **功能**: 学习如何与 SPL Token 程序交互，包括查询余额、理解 ATA (Associated Token Account) 模型及执行代币转账。
  - **知识点**: `@solana/spl-token`, `getAssociatedTokenAddress`, `createTransferInstruction`.
- **Create Token Mint**: 
  - **功能**: 在 Solana Devnet 上发布您自己的全新 SPL Token。
  - **知识点**: Mint 账户初始化过程, `SystemProgram.createAccount`, `Token.createInitMintInstruction`.

### Anchor 智能合约交互
- **Memo Contract (Anchor)**: 
  - **功能**: 实现一个备忘录智能合约，支持内容的存储、修改、删除，并带有所有者权限控制。
  - **知识点**: Anchor IDL 解析, `program.methods`, 状态存储。
- **Bank Demo (PDA)**: 
  - **功能**: 演示去中心化银行功能：存款、提款与 PDA (Program Derived Address) 资金托管。
  - **知识点**: PDA 推导, 跨程序调用 (CPI), 资金安全性验证。
- **Token Manager (Metadata)**: 
  - **功能**: 铸造新的 SPL Token 并注册元数据（名称、图标、官网），支持通过 Metaplex 元数据标准。
  - **知识点**: Metaplex 元数据标准, Token Metadata 程序交互。
- **代币兑换 (Token Swap)**: 
  - **功能**: 演示一个固定汇率的兑换池（AMM 基础），支持代币的双向兑换。
  - **知识点**: PDA 金库托管, 跨程序调用 (CPI), 自动做市商基础逻辑。

### 开发中 (Coming Soon)
- **NFT Minter**: 学习如何使用 Metaplex 协议在 Solana 上铸造自己的 NFT 集合。

---

## 快速开始

### 运行开发服务器

首先，安装依赖并运行开发服务器：

```bash
npm install
npm run dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000) 查看结果。

### 技术栈
- **框架**: Next.js 15
- **SDK**: `@solana/web3.js`, `@solana/spl-token`, `@coral-xyz/anchor`
- **UI**: Tailwind CSS, Lucide React
- **钱包适配器**: `@solana/wallet-adapter-base`
