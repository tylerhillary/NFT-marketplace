'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { NFTCard, NFTCardProps } from '@/components/ui/NFTCard';
import { ArrowRight, Plus, Sparkles, Filter, LayoutGrid, List, Search, X, Loader2 } from 'lucide-react';
import { useNFTOperations, useCollections } from '@/hooks/useNFTOperations';
import type { NFTItem } from '@/app/api/nfts/route';

export default function ExplorePage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeCategory, setActiveCategory] = useState('ALL_ASSETS');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<'price' | 'createdAt' | 'likes'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const { nfts, isLoading, error, searchNFTs } = useNFTOperations();
  const { collections, isLoading: collectionsLoading } = useCollections();

  // Build categories from collections
  const CATEGORIES = useMemo(() => {
    return ['ALL_ASSETS', ...collections.map(c => c.toUpperCase().replace(/\s+/g, '_'))];
  }, [collections]);

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const category = activeCategory === 'ALL_ASSETS' ? undefined : activeCategory.replace(/_/g, ' ');
      searchNFTs(searchQuery, {
        collection: category,
        minPrice: minPrice ? parseFloat(minPrice) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
        sortBy,
        sortOrder,
      });
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, activeCategory, minPrice, maxPrice, sortBy, sortOrder, searchNFTs]);

  // Format NFTs for display
  const formattedNFTs: NFTCardProps[] = useMemo(() => {
    return nfts.map((nft: NFTItem) => ({
      id: nft.id,
      name: nft.name,
      collection: nft.collection,
      price: nft.price,
      currency: nft.currency,
      image: nft.image,
      isListed: nft.isListed,
      author: { 
        name: nft.creator.slice(0, 8) + '...' + nft.creator.slice(-4), 
        avatar: '/img/0ed20d78b76bb72675811715468ede6e.jpg' 
      },
      likes: nft.likes,
    }));
  }, [nfts]);

  const handleClearFilters = useCallback(() => {
    setActiveCategory('ALL_ASSETS');
    setSearchQuery('');
    setMinPrice('');
    setMaxPrice('');
    searchNFTs('', {});
  }, [searchNFTs]);

  return (
    <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-20 font-mono overflow-x-hidden">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 sm:mb-12 border-b border-zinc-100 pb-6 sm:pb-12 gap-6">
        <div className="max-w-2xl w-full">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 text-white text-[10px] uppercase tracking-[0.3em] mb-6 sm:mb-8">
            CATALOG_v1.0 // ASSET_DISCOVERY
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter mb-4 sm:mb-6 text-zinc-900 uppercase leading-[0.9]">
            EXPLORE_NODES
          </h1>
          <p className="text-zinc-500 text-xs uppercase tracking-[0.2em] leading-loose max-w-2xl border-l-2 border-zinc-900 pl-4 sm:pl-6">
            Universal access to the Koda decentralized asset registry. 
            Filtering high-fidelity nodes across all verified protocol clusters.
          </p>
        </div>
        
        <div className="flex flex-col gap-4 w-full md:w-auto">
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="relative flex-1 md:w-80 group">
              <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
              <input 
                type="text" 
                placeholder="SEARCH_REGISTRY..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 pl-10 sm:pl-12 pr-10 py-3 text-[10px] uppercase tracking-widest outline-none focus:border-zinc-900 transition-all"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <div className="flex bg-zinc-50 border border-zinc-100 p-1 shrink-0">
              <button 
                onClick={() => setViewMode('grid')}
                className={`p-2 transition-all ${viewMode === 'grid' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:text-zinc-900'}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={`p-2 transition-all ${viewMode === 'list' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:text-zinc-900'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`btn-outline py-3 px-4 sm:px-6 flex items-center gap-2 sm:gap-3 transition-all text-[10px] shrink-0 ${showFilters ? 'bg-zinc-900 text-white border-zinc-900' : ''}`}
            >
              <Filter className="w-3 h-3" />
              <span className="hidden sm:inline">{showFilters ? 'HIDE_FILTERS' : 'INIT_FILTER'}</span>
              <span className="sm:hidden">FILTER</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category Strip */}
      <div className="flex gap-2 sm:gap-4 mb-8 sm:mb-12 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 sm:px-6 py-2 text-[10px] font-black tracking-[0.2em] border transition-all whitespace-nowrap ${
              activeCategory === cat 
                ? 'bg-zinc-900 text-white border-zinc-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]' 
                : 'bg-white text-zinc-400 border-zinc-100 hover:border-zinc-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="py-20 sm:py-32 text-center border border-zinc-100 bg-zinc-50 px-4">
          <Loader2 className="w-8 h-8 animate-spin text-zinc-400 mx-auto mb-4" />
          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.4em]">SYNCING_NODE_REGISTRY...</p>
        </div>
      ) : error ? (
        <div className="py-20 sm:py-32 text-center border border-zinc-100 bg-zinc-50 px-4">
          <p className="text-[10px] font-black text-rose-500 uppercase tracking-[0.4em]">SYNC_ERROR // {error}</p>
          <button 
            onClick={() => searchNFTs(searchQuery, {})}
            className="mt-6 text-[10px] font-black text-zinc-900 underline underline-offset-4 decoration-zinc-200 uppercase tracking-widest hover:text-zinc-500 transition-colors"
          >
            RETRY_SYNC
          </button>
        </div>
      ) : formattedNFTs.length > 0 ? (
        <div className={`grid gap-1 bg-zinc-200 border border-zinc-200 ${
          viewMode === 'grid' 
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
            : 'grid-cols-1'
        }`}>
          {formattedNFTs.map((nft) => (
            viewMode === 'grid' ? (
              <NFTCard key={nft.id} {...nft} />
            ) : (
              <div key={nft.id} className="bg-white p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between group hover:bg-zinc-50 transition-all gap-4">
                <div className="flex items-center gap-4 w-full">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-zinc-100 relative border border-zinc-200 overflow-hidden shrink-0">
                    <img src={nft.image} alt={nft.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-black text-xs text-zinc-900 uppercase tracking-wider truncate">{nft.name}</h3>
                    <p className="text-[10px] text-zinc-400 uppercase tracking-widest mt-1">{nft.collection}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 sm:gap-12 w-full sm:w-auto">
                  <div className="text-left sm:text-right">
                    <p className="text-[8px] text-zinc-400 uppercase tracking-widest">PRICE</p>
                    <p className="text-xs font-black text-zinc-900">{nft.price} {nft.currency}</p>
                  </div>
                  <div className="hidden sm:block text-right">
                    <p className="text-[8px] text-zinc-400 uppercase tracking-widest">OWNER</p>
                    <p className="text-xs font-black text-zinc-900 uppercase tracking-tighter truncate max-w-[100px]">{nft.author?.name}</p>
                  </div>
                  <Link href={`/nft/${nft.id}`} className="btn-outline py-2 px-4 sm:px-6 text-[8px] shrink-0">
                    VIEW
                  </Link>
                </div>
              </div>
            )
          ))}
        </div>
      ) : (
        <div className="py-20 sm:py-32 text-center border border-zinc-100 bg-zinc-50 px-4">
          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.4em]">NO_RESULTS_FOUND // RESET_FILTERS</p>
          <button 
            onClick={handleClearFilters}
            className="mt-6 text-[10px] font-black text-zinc-900 underline underline-offset-4 decoration-zinc-200 uppercase tracking-widest hover:text-zinc-500 transition-colors"
          >
            CLEAR_ALL_ACTIVE_FILTERS
          </button>
        </div>
      )}

      {!isLoading && formattedNFTs.length > 0 && (
        <div className="mt-12 sm:mt-20 text-center">
          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] mb-4">
            SHOWING {formattedNFTs.length} NODES
          </p>
        </div>
      )}
    </div>
  );
}
