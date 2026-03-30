# Environment Variables Configuration

This file documents the required environment variables for the NFT Marketplace application.

## Required Variables

### Wallet Connect Configuration
- **NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID**: Your WalletConnect project ID
  - Get one at: https://cloud.walletconnect.com

### Smart Contract Addresses
- **NEXT_PUBLIC_NFT_CONTRACT**: Address of your deployed NFT contract (ERC-721)
  - Example: `0x1234567890123456789012345678901234567890`
  - This contract should have a `mintNFT(recipient, tokenURI)` function

- **NEXT_PUBLIC_MARKETPLACE_CONTRACT**: Address of your deployed Marketplace contract
  - Example: `0x0987654321098765432109876543210987654321`
  - This contract should implement marketplace functions like `createListing`, `buyItem`, `placeBid`, etc.

### IPFS Configuration
- **NEXT_PUBLIC_IPFS_GATEWAY**: IPFS gateway URL for accessing stored content
  - Default: `https://ipfs.io/ipfs/`
  - Alternative: `https://gateway.pinata.cloud/ipfs/`

## How to Set Up

### Development (.env.local)

Create a `.env.local` file in the root directory:

```
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_NFT_CONTRACT=0x1234567890123456789012345678901234567890
NEXT_PUBLIC_MARKETPLACE_CONTRACT=0x0987654321098765432109876543210987654321
NEXT_PUBLIC_IPFS_GATEWAY=https://ipfs.io/ipfs/
```

### Production (.env.production.local)

For production deployments, create `.env.production.local` with your mainnet contract addresses.

## Troubleshooting

### "NFT contract not configured" Error
- Make sure `NEXT_PUBLIC_NFT_CONTRACT` is set in your `.env.local`
- Ensure the contract address is a valid Ethereum address (starts with 0x)

### "Marketplace contract not configured" Error
- Make sure `NEXT_PUBLIC_MARKETPLACE_CONTRACT` is set in your `.env.local`
- Ensure the contract address is a valid Ethereum address (starts with 0x)

### Deployment Failed - Insufficient Funds
- Make sure your wallet has enough ETH for gas fees
- If using testnet, request testnet ETH from a faucet
- Verify the contract addresses are correct

## Getting Contract Addresses

### Option 1: Deploy Your Own Contracts
Use a tool like Hardhat, Foundry, or Remix to deploy:
1. An ERC-721 NFT contract
2. A Marketplace contract

### Option 2: Use Existing Contracts
If you already have deployed contracts on testnet (Sepolia) or mainnet, use their addresses.

### Option 3: Use Mock Contracts (Development)
For development, you can deploy mock contracts on a testnet like Sepolia before moving to mainnet.

## Supported Networks

The application is configured to work with:
- Ethereum Mainnet
- Sepolia Testnet (recommended for development)
- Polygon Mainnet
- Polygon Amoy Testnet

Switch networks using your wallet (MetaMask, etc.).
