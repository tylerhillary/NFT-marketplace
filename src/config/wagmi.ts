import { http, createConfig } from 'wagmi';
import { mainnet, sepolia, polygon, polygonAmoy } from 'wagmi/chains';
import { getDefaultConfig } from '@rainbow-me/rainbowkit';

const projectId = process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID || 'YOUR_PROJECT_ID';

export const config = getDefaultConfig({
  appName: 'NFT Marketplace',
  projectId,
  chains: [mainnet, sepolia, polygon, polygonAmoy],
  ssr: true, // If your dApp uses server side rendering (SSR)
});
