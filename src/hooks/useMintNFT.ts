'use client';

import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';

// Mock ABI for NFT Minting
const NFT_ABI = [
  {
    name: 'safeMint',
    type: 'function',
    stateMutability: 'payable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'uri', type: 'string' },
    ],
    outputs: [],
  },
] as const;

export const useMintNFT = () => {
  const { writeContract, data: hash, error, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const mint = async (address: `0x${string}`, metadataUri: string, mintPrice: string = '0') => {
    try {
      const nftContractAddress = process.env.NEXT_PUBLIC_NFT_CONTRACT as `0x${string}` || '0x0000000000000000000000000000000000000000';
      
      if (nftContractAddress === '0x0000000000000000000000000000000000000000') {
        console.error('NFT contract not configured. Set NEXT_PUBLIC_NFT_CONTRACT in .env.local');
        return;
      }
      
      writeContract({
        address: nftContractAddress,
        abi: NFT_ABI,
        functionName: 'safeMint',
        args: [address, metadataUri],
        value: parseEther(mintPrice),
      });
    } catch (err) {
      console.error('Minting failed:', err);
    }
  };

  return {
    mint,
    isPending: isPending || isConfirming,
    isSuccess,
    error,
    hash,
  };
};
