'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { NFTCard } from '@/components/ui/NFTCard';
import { useNFTOperations } from '@/hooks/useNFTOperations';
import type { NFTItem } from '@/app/api/nfts/route';

export default function HomePage() {
  const [activeFilter, setActiveFilter] = useState('24H');
  const { nfts, isLoading, error } = useNFTOperations();
  
  // Get listed NFTs sorted by price
  const auctionNFTs = nfts
    .filter((nft: NFTItem) => nft.isListed)
    .sort((a, b) => parseFloat(b.price) - parseFloat(a.price))
    .slice(0, 4);

  // Calculate collection stats
  const collectionStats = nfts.reduce((acc: Record<string, { count: number; volume: number; image: string }>, nft: NFTItem) => {
    if (!acc[nft.collection]) {
      acc[nft.collection] = { count: 0, volume: 0, image: nft.image };
    }
    acc[nft.collection].count++;
    acc[nft.collection].volume += parseFloat(nft.price);
    return acc;
  }, {});

  const topCollections = Object.entries(collectionStats)
    .sort(([, a], [, b]) => b.volume - a.volume)
    .slice(0, 6)
    .map(([name, stats]) => ({
      name,
      count: stats.count,
      volume: stats.volume.toFixed(2),
      image: stats.image,
    }));

  // Format for NFTCard
  const formattedAuctions = auctionNFTs.map((nft: NFTItem) => ({
    id: nft.id,
    name: nft.name,
    collection: nft.collection,
    price: nft.price,
    currency: nft.currency,
    image: nft.image,
    isListed: nft.isListed,
    author: { 
      name: nft.creator.slice(0, 8) + '...', 
      avatar: '/img/0ed20d78b76bb72675811715468ede6e.jpg' 
    },
    likes: nft.likes,
    timeLeft: '12:45:30', // Mock time for display
  }));

  return (
    <div className="bg-white pb-20 font-mono">
      {/* Hero Section */}
      <section className="container mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-1 border border-zinc-200">
          {/* Main Hero Card */}
          <div className="lg:col-span-7 bg-zinc-50 p-6 sm:p-12 flex flex-col justify-end relative overflow-hidden border-r border-zinc-200">
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 text-white text-[10px] uppercase tracking-[0.3em] mb-6 sm:mb-8">
                PROT_v1.0 // GENESIS
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-zinc-900 mb-6 leading-[0.9] tracking-tighter uppercase">
                High Fidelity<br/>Digital Assets
              </h1>
              <p className="text-zinc-500 text-sm mb-8 sm:mb-10 max-w-md uppercase tracking-widest leading-relaxed">
                Precision infrastructure for the next generation of sovereign digital ownership.
              </p>
              <Link href="/explore" className="btn-create inline-block text-center w-full sm:w-auto" suppressHydrationWarning>
                EXPLORE_CATALOG
              </Link>
            </div>
          </div>

          {/* Side Hero Cards */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-1">
            <Link href="/nft/1" className="relative aspect-square overflow-hidden group border-b border-zinc-200 last:border-b-0">
              <Image src="/img/b323e987cc66f25b971052bc61d51fc9.jpg" alt="Robot" fill className="object-cover transition-all duration-700" />
              <div className="absolute inset-0 bg-zinc-900/10 group-hover:bg-transparent transition-colors" />
              <div className="absolute bottom-4 left-4 text-white z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="font-black text-xs uppercase tracking-tighter">ASSET_001</p>
              </div>
            </Link>
            <Link href="/nft/2" className="relative aspect-square overflow-hidden group border-b border-zinc-200 last:border-b-0">
              <Image src="/img/df848aff9bcedd36a52833bbf3a42794.jpg" alt="Meta Angels" fill className="object-cover transition-all duration-700" />
              <div className="absolute inset-0 bg-zinc-900/10 group-hover:bg-transparent transition-colors" />
              <div className="absolute bottom-4 left-4 text-white z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="font-black text-xs uppercase tracking-tighter">ASSET_002</p>
              </div>
            </Link>
            <Link href="/nft/3" className="relative aspect-square overflow-hidden group border-zinc-200">
              <Image src="/img/e34540f6b9b37e95d34e25a0263c9cfa.jpg" alt="Mutant" fill className="object-cover transition-all duration-700" />
              <div className="absolute inset-0 bg-zinc-900/10 group-hover:bg-transparent transition-colors" />
              <div className="absolute bottom-4 left-4 text-white z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="font-black text-xs uppercase tracking-tighter">ASSET_003</p>
              </div>
            </Link>
            <Link href="/nft/4" className="relative aspect-square overflow-hidden group border-zinc-200">
              <Image src="/img/05f0e06510f11c79ad29784f7aae876b.jpg" alt="Toys" fill className="object-cover transition-all duration-700" />
              <div className="absolute inset-0 bg-zinc-900/10 group-hover:bg-transparent transition-colors" />
              <div className="absolute bottom-4 left-4 text-white z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="font-black text-xs uppercase tracking-tighter">ASSET_004</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Running Auctions */}
      <section className="container mx-auto px-4 sm:px-6 pt-20 sm:pt-32">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 sm:mb-12 border-b border-zinc-100 pb-6 sm:pb-8 gap-4">
          <div>
            <h2 className="text-xs font-black text-zinc-400 uppercase tracking-[0.4em] mb-2">LIVE_EXECUTIONS</h2>
            <p className="text-2xl sm:text-3xl font-black text-zinc-900 uppercase tracking-tighter">Active Node Auctions</p>
          </div>
          <div className="flex gap-px bg-zinc-100 border border-zinc-100">
            <button className="w-12 h-12 bg-white flex items-center justify-center hover:bg-zinc-50 transition-colors" suppressHydrationWarning>
              <ChevronLeft className="w-4 h-4 text-zinc-900" />
            </button>
            <button className="w-12 h-12 bg-white flex items-center justify-center hover:bg-zinc-50 transition-colors" suppressHydrationWarning>
              <ChevronRight className="w-4 h-4 text-zinc-900" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {isLoading ? (
            <div className="col-span-full py-20 text-center">
              <Loader2 className="w-10 h-10 animate-spin text-zinc-400 mx-auto mb-4" />
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em]">SYNCING_AUCTIONS...</p>
            </div>
          ) : formattedAuctions.length > 0 ? (
            formattedAuctions.map(nft => (
              <NFTCard key={nft.id} {...nft} collection={nft.collection} isListed={true} />
            ))
          ) : (
            <div className="col-span-full py-20 text-center border border-zinc-200 bg-zinc-50">
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em]">NO_ACTIVE_AUCTIONS</p>
            </div>
          )}
        </div>
      </section>

      {/* Top Collections */}
      <section className="container mx-auto px-4 sm:px-6 pt-20 sm:pt-32">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 sm:mb-12 border-b border-zinc-100 pb-6 sm:pb-8 gap-4">
          <div>
            <h2 className="text-xs font-black text-zinc-400 uppercase tracking-[0.4em] mb-2">INDEX_PERFORMANCE</h2>
            <p className="text-2xl sm:text-3xl font-black text-zinc-900 uppercase tracking-tighter">Protocol Rankings</p>
          </div>
          <div className="flex bg-zinc-50 border border-zinc-100 p-1">
            {['24H', '7D', '30D'].map((t) => (
              <button 
                key={t} 
                onClick={() => setActiveFilter(t)}
                className={`px-3 sm:px-4 py-1.5 text-[10px] font-black tracking-widest transition-all ${activeFilter === t ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-900'}`} 
                suppressHydrationWarning
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-8 sm:gap-y-12 gap-x-6 sm:gap-x-12">
          {isLoading ? (
            <div className="col-span-full py-20 text-center">
              <Loader2 className="w-10 h-10 animate-spin text-zinc-400 mx-auto mb-4" />
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em]">CALCULATING_METRICS...</p>
            </div>
          ) : topCollections.length > 0 ? (
            topCollections.map((col, i) => (
              <Link href={`/explore?collection=${encodeURIComponent(col.name)}`} key={col.name} className="flex items-center gap-4 sm:gap-6 group cursor-pointer border-b border-zinc-50 pb-4 sm:pb-6 hover:border-zinc-200 transition-colors min-w-0">
                <span className="text-[10px] font-black text-zinc-300 w-4 font-mono shrink-0">{(i + 1).toString().padStart(2, '0')}</span>
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-zinc-50 relative border border-zinc-100 overflow-hidden shrink-0">
                  <Image src={col.image} alt={col.name} fill className="object-cover transition-all duration-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-black text-xs text-zinc-900 uppercase tracking-wider group-hover:text-zinc-500 transition-colors truncate">{col.name}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-1 h-1 bg-zinc-900 shrink-0" />
                    <span className="text-[10px] font-black text-zinc-400 font-mono tracking-tighter uppercase">{col.volume} ETH VOL</span>
                    <span className="text-[10px] font-black text-zinc-300">({col.count} items)</span>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="col-span-full py-20 text-center border border-zinc-200 bg-zinc-50">
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em]">NO_COLLECTIONS_FOUND</p>
            </div>
          )}
        </div>
      </section>

      {/* Trending Items */}
      <section className="container mx-auto px-4 sm:px-6 pt-20 sm:pt-32">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 sm:mb-12 border-b border-zinc-100 pb-6 sm:pb-8 gap-4">
          <div>
            <h2 className="text-xs font-black text-zinc-400 uppercase tracking-[0.4em] mb-2">MARKET_VELOCITY</h2>
            <p className="text-2xl sm:text-3xl font-black text-zinc-900 uppercase tracking-tighter">Trending Nodes</p>
          </div>
          <div className="flex gap-px bg-zinc-100 border border-zinc-100">
            <button className="w-12 h-12 bg-white flex items-center justify-center hover:bg-zinc-50 transition-colors" suppressHydrationWarning>
              <ChevronLeft className="w-4 h-4 text-zinc-900" />
            </button>
            <button className="w-12 h-12 bg-white flex items-center justify-center hover:bg-zinc-50 transition-colors" suppressHydrationWarning>
              <ChevronRight className="w-4 h-4 text-zinc-900" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1">
          {isLoading ? (
            <div className="col-span-full py-20 text-center">
              <Loader2 className="w-10 h-10 animate-spin text-zinc-400 mx-auto mb-4" />
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em]">FETCHING_TRENDING...</p>
            </div>
          ) : formattedAuctions.length > 0 ? (
            formattedAuctions.map(nft => (
              <NFTCard key={nft.id} {...nft} timeLeft={undefined} collection={nft.collection} isListed={true} />
            ))
          ) : (
            <div className="col-span-full py-20 text-center border border-zinc-200 bg-zinc-50">
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em]">NO_TRENDING_ITEMS</p>
            </div>
          )}
        </div>
        <div className="mt-12 sm:mt-20 text-center">
          <Link href="/explore" className="btn-outline px-8 sm:px-16 w-full sm:w-auto inline-block" suppressHydrationWarning>FETCH_MORE_NODES</Link>
        </div>
      </section>
    </div>
  );
}
