# NFT Marketplace Architecture & Design System

## 1. Architectural Overview
The frontend is built on **Next.js 14 (App Router)** to leverage Server Components for performance and SEO.

### Key Pillars:
- **Server Components:** Used for the Explore and Home pages to ensure fast initial paint and metadata indexing.
- **Client Components:** Used for interactive elements like the Minting Dashboard, Wallet Connection, and Buy/Bid actions.
- **State Management:** 
  - **Wagmi/TanStack Query:** Handles all blockchain state, caching, and synchronization.
  - **React Context:** Used for global UI state (notifications, modals).
- **Blockchain Interaction:** 
  - **Viem:** Low-level, type-safe interaction with Ethereum.
  - **RainbowKit:** Polished, accessible wallet connection experience.

## 2. Design System
The UI follows a **"Modern Web3"** aesthetic: high contrast, deep shadows, and vibrant accents.

### Typography
- **Sans-serif:** Inter (Primary) - Highly legible for data and labels.
- **Monospace:** Roboto Mono - Used for wallet addresses and transaction hashes.

### Color Palette
- **Brand Primary:** `#7c3aed` (Violet 600) - Action buttons, links, and highlights.
- **Brand Secondary:** `#10b981` (Emerald 500) - Success states and secondary actions.
- **Backgrounds:** 
  - Light: `#ffffff`
  - Dark: `#0f172a` (Slate 900)
- **Surfaces:** Used for cards and modals to create depth.

### UI Guidelines
- **Border Radius:** `1rem` (xl) for cards, `1.5rem` (2xl) for main containers/modals.
- **Spacing:** Base-4 grid system.
- **Micro-interactions:** Framer Motion for subtle hover states and loading transitions.

## 3. Performance Strategies
- **Image Optimization:** Utilizing `next/image` with specific `sizes` and `priority` for above-the-fold content.
- **Decentralized Data:** Implementing a proxy/caching layer for IPFS images to handle gateway latency.
- **Bundle Size:** Strategic use of `'use client'` to minimize the amount of JavaScript sent to the browser.
