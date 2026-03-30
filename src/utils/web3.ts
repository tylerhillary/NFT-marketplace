import { config } from '@/config/wagmi';

export const getNFTMetadata = async (tokenId: string) => {
  // In a real scenario, this would fetch from a subgraph or indexer
  // For now, we return mock data with optimized fields
  return {
    id: tokenId,
    name: `Asset #${tokenId}`,
    image: `https://ipfs.io/ipfs/placeholder/${tokenId}`,
    attributes: [],
    // Cache-Control headers would be handled by the API/CDN layer
  };
};

export const formatAddress = (address: string) => {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const truncateText = (text: string, length: number) => {
  if (text.length <= length) return text;
  return `${text.slice(0, length)}...`;
};
