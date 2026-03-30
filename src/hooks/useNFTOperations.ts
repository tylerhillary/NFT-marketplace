'use client';

import { useState, useCallback, useEffect } from 'react';
import type { NFTItem } from '@/app/api/nfts/route';

interface UseNFTOperationsReturn {
  nfts: NFTItem[];
  isLoading: boolean;
  error: string | null;
  searchNFTs: (query: string, filters?: NFTFilters) => Promise<void>;
  getNFTById: (id: string) => Promise<NFTItem | null>;
  getUserNFTs: (address: string) => Promise<void>;
  refreshNFTs: () => Promise<void>;
}

interface NFTFilters {
  collection?: string;
  minPrice?: number;
  maxPrice?: number;
  isListed?: boolean;
  sortBy?: 'price' | 'createdAt' | 'likes';
  sortOrder?: 'asc' | 'desc';
}

export const useNFTOperations = (): UseNFTOperationsReturn => {
  const [nfts, setNfts] = useState<NFTItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all NFTs
  const fetchNFTs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/nfts');
      const data = await response.json();
      
      if (data.success) {
        setNfts(data.data);
      } else {
        setError(data.error || 'Failed to fetch NFTs');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch NFTs');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Search NFTs with filters
  const searchNFTs = useCallback(async (query: string, filters?: NFTFilters) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      if (query) params.append('q', query);
      if (filters?.collection) params.append('collection', filters.collection);
      if (filters?.minPrice !== undefined) params.append('minPrice', filters.minPrice.toString());
      if (filters?.maxPrice !== undefined) params.append('maxPrice', filters.maxPrice.toString());
      if (filters?.isListed !== undefined) params.append('isListed', filters.isListed.toString());
      
      const response = await fetch(`/api/nfts?${params.toString()}`);
      const data = await response.json();
      
      if (data.success) {
        let results = data.data;
        
        // Apply client-side sorting
        if (filters?.sortBy) {
          results = [...results].sort((a, b) => {
            let aVal: number | string;
            let bVal: number | string;
            
            if (filters.sortBy === 'price') {
              aVal = parseFloat(a.price);
              bVal = parseFloat(b.price);
            } else if (filters.sortBy === 'likes') {
              aVal = a.likes;
              bVal = b.likes;
            } else {
              aVal = new Date(a.createdAt).getTime();
              bVal = new Date(b.createdAt).getTime();
            }
            
            if (filters.sortOrder === 'desc') {
              return typeof bVal === 'number' && typeof aVal === 'number' 
                ? bVal - aVal 
                : String(bVal).localeCompare(String(aVal));
            }
            return typeof aVal === 'number' && typeof bVal === 'number'
              ? aVal - bVal
              : String(aVal).localeCompare(String(bVal));
          });
        }
        
        setNfts(results);
      } else {
        setError(data.error || 'Failed to search NFTs');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search NFTs');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get NFT by ID
  const getNFTById = useCallback(async (id: string): Promise<NFTItem | null> => {
    try {
      const response = await fetch(`/api/nfts?id=${id}`);
      const data = await response.json();
      
      if (data.success) {
        return data.data.find((nft: NFTItem) => nft.id === id) || null;
      }
      return null;
    } catch (err) {
      console.error('Failed to get NFT:', err);
      return null;
    }
  }, []);

  // Get user's NFTs
  const getUserNFTs = useCallback(async (address: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/nfts?owner=${address}`);
      const data = await response.json();
      
      if (data.success) {
        setNfts(data.data);
      } else {
        setError(data.error || 'Failed to fetch user NFTs');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch user NFTs');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Refresh NFTs
  const refreshNFTs = useCallback(async () => {
    await fetchNFTs();
  }, [fetchNFTs]);

  // Initial fetch
  useEffect(() => {
    fetchNFTs();
  }, [fetchNFTs]);

  return {
    nfts,
    isLoading,
    error,
    searchNFTs,
    getNFTById,
    getUserNFTs,
    refreshNFTs,
  };
};

// Hook for single NFT operations
export const useSingleNFT = (id: string) => {
  const [nft, setNft] = useState<NFTItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNFT = useCallback(async () => {
    if (!id) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/nfts');
      const data = await response.json();
      
      if (data.success) {
        const found = data.data.find((n: NFTItem) => n.id === id);
        if (found) {
          setNft(found);
        } else {
          setError('NFT not found');
        }
      } else {
        setError(data.error || 'Failed to fetch NFT');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch NFT');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  // Update NFT (for buy, sell, price changes)
  const updateNFT = useCallback(async (updates: Partial<NFTItem>) => {
    if (!id) return null;
    
    try {
      const response = await fetch('/api/nfts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...updates }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setNft(data.data);
        return data.data;
      } else {
        throw new Error(data.error || 'Failed to update NFT');
      }
    } catch (err) {
      console.error('Update error:', err);
      throw err;
    }
  }, [id]);

  useEffect(() => {
    fetchNFT();
  }, [fetchNFT]);

  return {
    nft,
    isLoading,
    error,
    refresh: fetchNFT,
    updateNFT,
  };
};

// Hook for collections
export const useCollections = () => {
  const [collections, setCollections] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchCollections = useCallback(async () => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/nfts');
      const data = await response.json();
      
      if (data.success) {
        const uniqueCollections = [...new Set(data.data.map((nft: NFTItem) => nft.collection))];
        setCollections(uniqueCollections);
      }
    } catch (err) {
      console.error('Failed to fetch collections:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  return { collections, isLoading, refresh: fetchCollections };
};
