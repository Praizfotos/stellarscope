# 🔭 StellarScope

> A clean, open-source Stellar account explorer and transaction dashboard built with React + TypeScript.

![React](https://img.shields.io/badge/React-18-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-8-purple?logo=vite)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-teal?logo=tailwindcss)
![Stellar](https://img.shields.io/badge/Stellar-SDK-black?logo=stellar)
![Tests](https://img.shields.io/badge/Tests-45%20passing-brightgreen)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 📸 Preview

> Dashboard screenshot coming soon.

---

## ✨ Features

- 🔗 Connect your **Freighter wallet** or explore any Stellar public address
- 💰 View **XLM + custom asset balances** in real time (7 decimal place precision)
- 📋 Browse **transaction history** with real operation type labels and type filters
- 📈 Live **XLM/USD price** with 24h change indicator (CoinGecko + Coinpaprika fallback)
- 🌐 Toggle between **Mainnet and Testnet** instantly — persisted to localStorage
- 🔍 Inspect **account details** — thresholds, multi-sig signers, on-chain data entries
- ♾️ **Paginated transactions** with cursor-based Load More
- 🧪 **45 passing tests** — property-based (fast-check) + unit (Vitest + RTL)

---

## 🛠 Tech Stack

| Tool | Purpose |
|---|---|
| React 18 + TypeScript (strict) | UI + type safety |
| Vite 8 | Fast bundler |
| TailwindCSS 4 | Utility-class styling |
| @stellar/stellar-sdk 16 | Stellar Horizon API |
| @stellar/freighter-api 6 | Wallet connection |
| TanStack React Query 5 | Data fetching + caching |
| Zustand 5 | Global state (wallet + network) |
| Vitest + React Testing Library | Unit + component tests |
| fast-check | Property-based testing |

---

## 🚀 Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/stellarscope.git
cd stellarscope
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run the dev server

```bash
npm run dev
```

App runs at: **http://localhost:5173**

> **Tip:** Use Testnet for development. Switch networks using the toggle in the top-right corner.  
> Fund a testnet account at [friendbot.stellar.org](https://friendbot.stellar.org).

---

## 🧪 Running Tests

```bash
npm test
```

The test suite includes:
- **Property-based tests** (fast-check) — `truncateAddress`, `isValidPublicKey`, `decodeBase64`, price change colors, transaction filters, and more
- **Unit tests** (Vitest + React Testing Library) — all UI components, wallet store, service layer

---

## 🏗 Build for Production

```bash
npm run build
```

Output in `dist/`. No backend required — fully client-side.

---

## 📁 Project Structure

```
src/
├── components/       # UI components
│   ├── AccountCard.tsx
│   ├── AccountDetails.tsx
│   ├── ErrorBoundary.tsx
│   ├── NetworkToggle.tsx
│   ├── PriceBanner.tsx
│   ├── TransactionFilter.tsx
│   ├── TransactionItem.tsx
│   ├── TransactionList.tsx
│   └── WalletConnect.tsx
├── constants/        # Network URLs, Stellar Expert base URLs
├── hooks/            # Custom React hooks (useAccount, useTransactions, useXlmPrice, useWallet)
├── pages/            # Dashboard page
├── services/         # stellarService.ts — Horizon API, pure functions
├── store/            # Zustand wallet store (publicKey + network, persist network)
├── types/            # TypeScript domain types (StellarAccount, StellarTransaction, etc.)
└── utils/            # Formatters (truncateAddress, formatDate, formatBalance, decodeBase64)
```

---

## 🏗 Architecture

```
App.tsx
├── PriceBanner          ← live XLM/USD price (CoinGecko → Coinpaprika fallback, 60s refresh)
├── NetworkToggle        ← Mainnet / Testnet switch
└── Dashboard
    ├── WalletConnect    ← Freighter wallet or manual key entry
    ├── AccountCard      ← balances, sequence, subentries
    │   └── AccountDetails   ← thresholds, signers, data entries
    └── TransactionList
        ├── TransactionFilter  ← operation type filter chips
        └── TransactionItem    ← single transaction row
```

**Data flow:**
1. User connects wallet → `walletStore.setPublicKey`
2. `useAccount` / `useTransactions` hooks trigger React Query fetches via `stellarService`
3. `stellarService` maps raw Horizon SDK types to typed domain objects
4. Components render strictly typed data — no raw SDK types in the UI layer
5. Network switch → Zustand store update → React Query invalidation → automatic refetch

---

## 🌐 Network Info

| Network | Horizon URL |
|---|---|
| Mainnet | https://horizon.stellar.org |
| Testnet | https://horizon-testnet.stellar.org |

---

## 🤝 Contributing

We welcome contributions! Open issues for community contributors:

| Issue | Difficulty | Points |
|---|---|---|
| Add copy-to-clipboard button for public key | Trivial | 100 pts |
| Add asset detail modal when clicking a balance | Medium | 150 pts |
| Add QR code display for Stellar address | Medium | 150 pts |
| Build an Offers tab to show open DEX offers | High | 200 pts |
| Dark mode support using TailwindCSS `dark:` classes | Trivial | 100 pts |

**To contribute:**
1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit using conventional commits: `feat:`, `fix:`, `chore:`, `docs:`
4. Open a pull request

**Code standards:**
- TypeScript strict mode — no `any` types
- TailwindCSS utility classes only — no inline styles
- Components stay under 150 non-blank, non-comment lines
- All async operations handle loading / error / success states
- Run `npm test` before submitting a PR

---

## 📄 License

MIT © 2024 StellarScope Contributors
