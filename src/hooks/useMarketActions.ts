'use client';

import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';

const MARKETPLACE_ABI = [
  {
    name: 'buyItem',
    type: 'function',
    stateMutability: 'payable',
    inputs: [
      { name: 'nftAddress', type: 'address' },
      { name: 'tokenId', type: 'uint256' },
    ],
    outputs: [],
  },
  {
    name: 'placeBid',
    type: 'function',
    stateMutability: 'payable',
    inputs: [
      { name: 'nftAddress', type: 'address' },
      { name: 'tokenId', type: 'uint256' },
    ],
    outputs: [],
  },
] as const;

export const useMarketActions = () => {
  const { writeContract, data: hash, error, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const buyNFT = async (nftAddress: `0x${string}`, tokenId: bigint, price: string) => {
    writeContract({
      address: '0x0000000000000000000000000000000000000000',
      abi: MARKETPLACE_ABI,
      functionName: 'buyItem',
      args: [nftAddress, tokenId],
      value: parseEther(price),
    });
  };

  const placeBid = async (nftAddress: `0x${string}`, tokenId: bigint, bidAmount: string) => {
    writeContract({
      address: '0x0000000000000000000000000000000000000000',
      abi: MARKETPLACE_ABI,
      functionName: 'placeBid',
      args: [nftAddress, tokenId],
      value: parseEther(bidAmount),
    });
  };

  return {
    buyNFT,
    placeBid,
    isPending: isPending || isConfirming,
    isSuccess,
    error,
    hash,
  };
};
