# Solana Dev Mentor 项目规范

本文档定义了项目的技术栈、UI 风格指南和编码标准，后续所有页面的生成应严格遵守此规范。

## 1. 技术栈 (Tech Stack)

- **框架**: [Next.js 15+](https://nextjs.org/) (App Router)
- **语言**: [TypeScript](https://www.typescriptlang.org/)
- **样式**: [Tailwind CSS](https://tailwindcss.com/)
- **图标**: [Lucide React](https://lucide.dev/)
- **Solana SDK**: 
  - `@solana/web3.js` (核心交互)
  - `@solana/wallet-adapter-react` (钱包状态)
  - `@solana/wallet-adapter-react-ui` (钱包 UI)
  - `@coral-xyz/anchor` (合约交互)
- **动画**: Tailwind 内置 Transition / Animation (或 Framer Motion)

## 2. UI 视觉规范 (UI Design System)

### 2.1 颜色标准 (Colors)
- **背景**: 主背景使用 `#0a0a0a` 或 `bg-gray-900`。
- **文字**: 
  - 主标题: `text-white` 或 `bg-gradient-to-r from-white to-gray-500`。
  - 描述文字: `text-gray-400` 或 `text-gray-500`。
- **品牌色**: 
  - 基础功能 (Keypair): 紫色/粉色 (`purple-500`, `pink-500`)。
  - 合约功能 (Anchor): 绿色 (`green-500`)。
  - 高级功能 (NFT): 蓝色 (`blue-500`)。

### 2.2 核心样式组件 (Core Components)
- **毛玻璃效果 (Glassmorphism)**: 
  - 背景: `bg-white/[0.02]`
  - 边框: `border-white/5`
  - 模糊: `backdrop-blur-md`
- **卡片/列表项**:
  - 圆角: `rounded-2xl` 或 `rounded-3xl`
  - 悬停: `hover:bg-white/[0.05]`, `hover:border-white/10`, `transition-all`
- **渐变装饰**:
  - 背景使用低透明度的圆球模糊渐变 (Blur Orbs) 增加空间感。

## 3. 布局规范 (Layout Patterns)

### 3.1 首页导航 (Home Navigation)
- 使用 **垂直列表** 布局。
- 每个项目包含：左侧图标、中间标题/描述、右侧指示箭头。
- 整个条目作为 `Link` 容器。

### 3.2 详情页 (Demo Pages)
- **顶部导航**: 左上角提供 `返回首页` 按钮（使用 `ArrowLeft` 图标）。
- **内容容器**: 最大宽度 `max-w-2xl` 或 `max-w-4xl`，水平居中。
- **模块划分**: 
  - 头部 (Header): 标题 + 钱包连接按钮。
  - 功能区 (Feature Cards): 使用毛玻璃样式的独立卡片封装功能逻辑。

## 4. 编码最佳实践 (Coding Standards)

- **客户端组件**: 所有涉及 React Hooks 或浏览器 API 的文件必须在顶部声明 `'use client'`。
- **路径别名**: 使用 `@/` 引用 `src` 目录下的内容。
- **Solana 交互**: 
  - 使用 `useConnection()` 和 `useWallet()` 获取上下文。
  - 涉及转账等敏感操作时，必须添加安全警示 UI。
  - 必须处理 `loading` 和 `error` 状态。
- **响应式**: 必须兼容移动端布局 (使用 Tailwind 的 `md:`, `lg:` 前缀)。
