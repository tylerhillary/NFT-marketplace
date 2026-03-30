'use client';

import { useReadContract, useWatchContractEvent } from 'wagmi';

const MARKETPLACE_ABI = [
  {
    name: 'getListing',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'nftAddress', type: 'address' }, { name: 'tokenId', type: 'uint256' }],
    outputs: [
      {
        type: 'tuple',
        components: [
          { name: 'seller', type: 'address' },
          { name: 'price', type: 'uint256' },
          { name: 'active', type: 'bool' },
        ],
      },
    ],
  },
] as const;

export const useListingStatus = (nftAddress: `0x${string}`, tokenId: bigint) => {
  const { data, isLoading, refetch } = useReadContract({
    address: '0x0000000000000000000000000000000000000000', // Marketplace address
    abi: MARKETPLACE_ABI,
    functionName: 'getListing',
    args: [nftAddress, tokenId],
  });

  // Watch for listing updates
  useWatchContractEvent({
    address: '0x0000000000000000000000000000000000000000',
    abi: MARKETPLACE_ABI,
    eventName: 'ListingUpdated', // Assuming this event exists
    onLogs() {
      refetch();
    },
  });

  return {
    listing: data,
    isLoading,
  };
};
