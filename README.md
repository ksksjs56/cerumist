# CeruMist · 青雾链匣

轻量隐私多链**离线**网页钱包：基于 [TokenCore](https://github.com/consenlabs/token-core-monorepo)（`@consenlabs/tcx-wasm`）本地签名，UI 遵循 [token-ui](https://github.com/consenlabs/token-ui) 设计规范（青雾蓝绿 + 奶白/暗色双主题）。

## 特性

| 模块 | 说明 |
|------|------|
| 冷匣密钥 | 助记词 / 私钥 / Keystore JSON，TokenCore 派生地址，备份词强制校验 |
| 多链快照 | ETH / BSC / Base / Arbitrum / Polygon / Sepolia，收藏常用链、隐藏冷门链 |
| 风控防护 | 合约地址预警、自转账拦截、重复确认弹窗 |
| 智能速汇 | **两步**转账，Gas 自动缓冲，可仅导出离线签名 JSON |
| 跨端 | Tailwind 响应式，桌面浮动导航 + 移动底栏，收款二维码 |

## 技术栈

- Vite 5 + React 18 + TypeScript
- TailwindCSS · Jotai · React Router 6
- TokenCore WASM · ethers（私钥 → Keystore）

## 在线演示

- **GitHub Pages**：https://ksksjs56.github.io/cerumist/
- **仓库**：https://github.com/ksksjs56/cerumist

## 本地运行

```bash
cd wallets/cerumist
npm install
npm run dev
```

打开 **http://localhost:5176**（默认 Sepolia 测试网）。

## 构建

```bash
npm run build        # Vercel / 根路径
npm run build:pages  # GitHub Pages 子路径 /cerumist/
```

## 部署 Vercel

1. 导入仓库子目录 `wallets/cerumist`
2. Framework: **Vite**，Build: `npm run build`，Output: `dist`
3. 已含 `vercel.json` SPA 回退

```bash
npx vercel --prod
```

## 安全

- 助记词、私钥、密码**仅存本机** `localStorage`
- 无后端、无埋点、无数据上传
- 清除浏览器数据将丢失钱包，请完成助记词离线备份

## 结构

```
src/
├── lib/          # TokenCore、RPC、风控、离线导出
├── store/        # Jotai atoms
├── pages/        # 门禁 / 资产匣 / 速汇 / 地址签 / 偏好
└── components/   # 布局与 UI
```

## License

Apache-2.0（与 TokenCore 一致）
