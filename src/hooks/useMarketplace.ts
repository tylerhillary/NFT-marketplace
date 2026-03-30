'use client';

import { useState, useCallback, useEffect } from 'react';
import { useAccount, usePublicClient, useWalletClient } from 'wagmi';
import { parseEther, formatEther, type Address } from 'viem';

// NFT Marketplace Contract ABI
const MARKETPLACE_ABI = [
  {
    name: 'createListing',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'nftContract', type: 'address' },
      { name: 'tokenId', type: 'uint256' },
      { name: 'price', type: 'uint256' },
    ],
    outputs: [],
  },
  {
    name: 'buyItem',
    type: 'function',
    stateMutability: 'payable',
    inputs: [
      { name: 'nftContract', type: 'address' },
      { name: 'tokenId', type: 'uint256' },
    ],
    outputs: [],
  },
  {
    name: 'cancelListing',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'nftContract', type: 'address' },
      { name: 'tokenId', type: 'uint256' },
    ],
    outputs: [],
  },
  {
    name: 'updateListing',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'nftContract', type: 'address' },
      { name: 'tokenId', type: 'uint256' },
      { name: 'newPrice', type: 'uint256' },
    ],
    outputs: [],
  },
  {
    name: 'getListing',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'nftContract', type: 'address' },
      { name: 'tokenId', type: 'uint256' },
    ],
    outputs: [
      { name: 'seller', type: 'address' },
      { name: 'price', type: 'uint256' },
      { name: 'isActive', type: 'bool' },
    ],
  },
  {
    name: 'placeBid',
    type: 'function',
    stateMutability: 'payable',
    inputs: [
      { name: 'nftContract', type: 'address' },
      { name: 'tokenId', type: 'uint256' },
      { name: 'bidAmount', type: 'uint256' },
    ],
    outputs: [],
  },
] as const;

// ERC721 NFT Contract ABI (simplified)
const ERC721_ABI = [
  {
    name: 'approve',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'tokenId', type: 'uint256' },
    ],
    outputs: [],
  },
  {
    name: 'getApproved',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    outputs: [{ name: 'operator', type: 'address' }],
  },
  {
    name: 'ownerOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    outputs: [{ name: 'owner', type: 'address' }],
  },
  {
    name: 'transferFrom',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'from', type: 'address' },
      { name: 'to', type: 'address' },
      { name: 'tokenId', type: 'uint256' },
    ],
    outputs: [],
  },
] as const;

// NFT Minting Contract ABI
const NFT_MINT_ABI = [
  {
    name: 'mintNFT',
    type: 'function',
    stateMutability: 'payable',
    inputs: [
      { name: 'recipient', type: 'address' },
      { name: 'tokenURI', type: 'string' },
    ],
    outputs: [{ name: 'tokenId', type: 'uint256' }],
  },
  {
    name: 'mintingFee',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: 'fee', type: 'uint256' }],
  },
] as const;

interface Listing {
  seller: Address;
  price: bigint;
  isActive: boolean;
}

interface TransactionState {
  isLoading: boolean;
  isSuccess: boolean;
  error: string | null;
  hash: string | null;
}

export const useMarketplace = () => {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  
  const [txState, setTxState] = useState<TransactionState>({
    isLoading: false,
    isSuccess: false,
    error: null,
    hash: null,
  });

  // Contract addresses - using Sepolia testnet addresses for demo
  const MARKETPLACE_ADDRESS = process.env.NEXT_PUBLIC_MARKETPLACE_CONTRACT as Address || '0x0000000000000000000000000000000000000000';
  const NFT_MINT_ADDRESS = process.env.NEXT_PUBLIC_NFT_CONTRACT as Address || '0x0000000000000000000000000000000000000000';

  const resetState = useCallback(() => {
    setTxState({
      isLoading: false,
      isSuccess: false,
      error: null,
      hash: null,
    });
  }, []);

  // Mint NFT
  const mintNFT = useCallback(async (metadataUri: string, mintPrice: string) => {
    if (!walletClient || !address) return;
    
    if (NFT_MINT_ADDRESS === '0x0000000000000000000000000000000000000000') {
      const errorMessage = 'NFT contract not configured. Set NEXT_PUBLIC_NFT_CONTRACT in .env.local';
      setTxState({ isLoading: false, isSuccess: false, error: errorMessage, hash: null });
      return null;
    }
    
    setTxState({ isLoading: true, isSuccess: false, error: null, hash: null });
    
    try {
      const hash = await walletClient.writeContract({
        address: NFT_MINT_ADDRESS,
        abi: NFT_MINT_ABI,
        functionName: 'mintNFT',
        args: [address, metadataUri],
        value: parseEther(mintPrice),
      });

      setTxState(prev => ({ ...prev, hash }));

      // Wait for confirmation
      if (publicClient) {
        await publicClient.waitForTransactionReceipt({ hash });
      }

      setTxState({ isLoading: false, isSuccess: true, error: null, hash });
      return hash;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Minting failed';
      setTxState({ isLoading: false, isSuccess: false, error: errorMessage, hash: null });
      return null;
    }
  }, [walletClient, address, publicClient, NFT_MINT_ADDRESS]);

  // Create listing
  const createListing = useCallback(async (nftContract: Address, tokenId: bigint, price: string) => {
    if (!walletClient || !address) return;
    
    if (MARKETPLACE_ADDRESS === '0x0000000000000000000000000000000000000000') {
      const errorMessage = 'Marketplace contract not configured. Set NEXT_PUBLIC_MARKETPLACE_CONTRACT in .env.local';
      setTxState({ isLoading: false, isSuccess: false, error: errorMessage, hash: null });
      return null;
    }

    setTxState({ isLoading: true, isSuccess: false, error: null, hash: null });

    try {
      // First approve marketplace to handle the NFT
      await walletClient.writeContract({
        address: nftContract,
        abi: ERC721_ABI,
        functionName: 'approve',
        args: [MARKETPLACE_ADDRESS, tokenId],
      });

      // Then create the listing
      const hash = await walletClient.writeContract({
        address: MARKETPLACE_ADDRESS,
        abi: MARKETPLACE_ABI,
        functionName: 'createListing',
        args: [nftContract, tokenId, parseEther(price)],
      });

      setTxState(prev => ({ ...prev, hash }));

      if (publicClient) {
        await publicClient.waitForTransactionReceipt({ hash });
      }

      setTxState({ isLoading: false, isSuccess: true, error: null, hash });
      return hash;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Listing creation failed';
      setTxState({ isLoading: false, isSuccess: false, error: errorMessage, hash: null });
      return null;
    }
  }, [walletClient, address, publicClient, MARKETPLACE_ADDRESS]);

  // Buy NFT
  const buyNFT = useCallback(async (nftContract: Address, tokenId: bigint, price: string) => {
    if (!walletClient || !address) return;
    
    if (MARKETPLACE_ADDRESS === '0x0000000000000000000000000000000000000000') {
      const errorMessage = 'Marketplace contract not configured. Set NEXT_PUBLIC_MARKETPLACE_CONTRACT in .env.local';
      setTxState({ isLoading: false, isSuccess: false, error: errorMessage, hash: null });
      return null;
    }

    setTxState({ isLoading: true, isSuccess: false, error: null, hash: null });

    try {
      const hash = await walletClient.writeContract({
        address: MARKETPLACE_ADDRESS,
        abi: MARKETPLACE_ABI,
        functionName: 'buyItem',
        args: [nftContract, tokenId],
        value: parseEther(price),
      });

      setTxState(prev => ({ ...prev, hash }));

      if (publicClient) {
        await publicClient.waitForTransactionReceipt({ hash });
      }

      setTxState({ isLoading: false, isSuccess: true, error: null, hash });
      return hash;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Purchase failed';
      setTxState({ isLoading: false, isSuccess: false, error: errorMessage, hash: null });
      return null;
    }
  }, [walletClient, address, publicClient, MARKETPLACE_ADDRESS]);

  // Cancel listing
  const cancelListing = useCallback(async (nftContract: Address, tokenId: bigint) => {
    if (!walletClient || !address) return;
    
    if (MARKETPLACE_ADDRESS === '0x0000000000000000000000000000000000000000') {
      const errorMessage = 'Marketplace contract not configured. Set NEXT_PUBLIC_MARKETPLACE_CONTRACT in .env.local';
      setTxState({ isLoading: false, isSuccess: false, error: errorMessage, hash: null });
      return null;
    }

    setTxState({ isLoading: true, isSuccess: false, error: null, hash: null });

    try {
      const hash = await walletClient.writeContract({
        address: MARKETPLACE_ADDRESS,
        abi: MARKETPLACE_ABI,
        functionName: 'cancelListing',
        args: [nftContract, tokenId],
      });

      setTxState(prev => ({ ...prev, hash }));

      if (publicClient) {
        await publicClient.waitForTransactionReceipt({ hash });
      }

      setTxState({ isLoading: false, isSuccess: true, error: null, hash });
      return hash;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Cancel failed';
      setTxState({ isLoading: false, isSuccess: false, error: errorMessage, hash: null });
      return null;
    }
  }, [walletClient, address, publicClient, MARKETPLACE_ADDRESS]);

  // Update listing price
  const updateListing = useCallback(async (nftContract: Address, tokenId: bigint, newPrice: string) => {
    if (!walletClient || !address) return;
    
    if (MARKETPLACE_ADDRESS === '0x0000000000000000000000000000000000000000') {
      const errorMessage = 'Marketplace contract not configured. Set NEXT_PUBLIC_MARKETPLACE_CONTRACT in .env.local';
      setTxState({ isLoading: false, isSuccess: false, error: errorMessage, hash: null });
      return null;
    }

    setTxState({ isLoading: true, isSuccess: false, error: null, hash: null });

    try {
      const hash = await walletClient.writeContract({
        address: MARKETPLACE_ADDRESS,
        abi: MARKETPLACE_ABI,
        functionName: 'updateListing',
        args: [nftContract, tokenId, parseEther(newPrice)],
      });

      setTxState(prev => ({ ...prev, hash }));

      if (publicClient) {
        await publicClient.waitForTransactionReceipt({ hash });
      }

      setTxState({ isLoading: false, isSuccess: true, error: null, hash });
      return hash;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Update failed';
      setTxState({ isLoading: false, isSuccess: false, error: errorMessage, hash: null });
      return null;
    }
  }, [walletClient, address, publicClient, MARKETPLACE_ADDRESS]);

  // Get listing details
  const getListing = useCallback(async (nftContract: Address, tokenId: bigint): Promise<Listing | null> => {
    if (!publicClient) return null;

    try {
      const result = await publicClient.readContract({
        address: MARKETPLACE_ADDRESS,
        abi: MARKETPLACE_ABI,
        functionFunction: 'getListing',
        args: [nftContract, tokenId],
      });

      return {
        seller: result[0],
        price: result[1],
        isActive: result[2],
      };
    } catch (err) {
      console.error('Failed to get listing:', err);
      return null;
    }
  }, [publicClient, MARKETPLACE_ADDRESS]);

  return {
    mintNFT,
    createListing,
    buyNFT,
    cancelListing,
    updateListing,
    getListing,
    txState,
    resetState,
    contracts: {
      marketplace: MARKETPLACE_ADDRESS,
      nftMinter: NFT_MINT_ADDRESS,
    },
  };
};

export type { Listing, TransactionState };
