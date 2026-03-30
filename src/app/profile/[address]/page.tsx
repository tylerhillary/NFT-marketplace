'use client';

import { use, useState } from 'react';
import { useAccount } from 'wagmi';
import { NFTCard } from '@/components/ui/NFTCard';
import { User, Wallet, Grid, ShoppingBag, Heart, Terminal, Shield, Activity, Loader2 } from 'lucide-react';
import { CustomConnectButton } from '@/components/ui/ConnectButton';
import { useNFTOperations } from '@/hooks/useNFTOperations';
import type { NFTItem } from '@/app/api/nfts/route';

export default function ProfilePage({ params }: { params: Promise<{ address: string }> }) {
  const { address: profileAddressParam } = use(params);
  const { address: connectedAddress, isConnected } = useAccount();
  const profileAddress = profileAddressParam || connectedAddress;
  const [activeTab, setActiveTab] = useState<'collected' | 'created' | 'favorited'>('collected');
  
  const { nfts, isLoading, error } = useNFTOperations();

  // Filter NFTs based on active tab
  const filteredNFTs = nfts.filter((nft: NFTItem) => {
    if (!profileAddress) return false;
    const normalizedProfile = profileAddress.toLowerCase();
    
    if (activeTab === 'collected') {
      return nft.owner.toLowerCase() === normalizedProfile;
    } else if (activeTab === 'created') {
      return nft.creator.toLowerCase() === normalizedProfile;
    }
    return false; // favorited not implemented yet
  });

  // Format for NFTCard
  const userNFTs = filteredNFTs.map((nft: NFTItem) => ({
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
  }));

  if (!isConnected && !profileAddressParam) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-white font-mono">
        <div className="w-16 h-16 bg-zinc-50 border border-zinc-200 flex items-center justify-center mb-8">
          <Terminal className="w-8 h-8 text-zinc-400" />
        </div>
        <h2 className="text-xs font-black mb-8 text-zinc-900 uppercase tracking-[0.3em]">AUTH_REQUIRED // SESSION_NULL</h2>
        <CustomConnectButton />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-mono overflow-x-hidden">
      {/* Technical Header */}
      <div className="h-32 sm:h-48 bg-zinc-50 border-b border-zinc-200 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-zinc-200 to-transparent" />
      </div>

      <div className="container mx-auto px-4 sm:px-6">
        <div className="relative -mt-8 sm:-mt-12 flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-end sm:gap-8 mb-10 sm:mb-16">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-8">
            <div className="w-24 h-24 sm:w-32 sm:h-32 bg-white border border-zinc-200 p-1 shrink-0">
              <div className="w-full h-full bg-zinc-50 flex items-center justify-center overflow-hidden relative">
                <User className="w-10 h-10 sm:w-12 sm:h-12 text-zinc-200" />
                <div className="absolute bottom-2 right-2 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
              </div>
            </div>
            <div className="sm:pb-2 min-w-0 flex-1">
              <div className="flex items-center gap-2 text-zinc-400 text-[10px] font-black uppercase tracking-[0.3em] mb-2">
                <Shield className="w-3 h-3 text-zinc-900 shrink-0" />
                <span className="truncate">VERIFIED_NODE_OPERATOR</span>
              </div>
              <h1 className="text-lg sm:text-2xl font-black text-zinc-900 tracking-tighter uppercase truncate max-w-full sm:max-w-md">
                {profileAddress}
              </h1>
            </div>
          </div>
          
          <div className="flex gap-2 sm:pb-2">
            <button className="btn-outline py-2.5 px-4 sm:px-6 text-[10px] whitespace-nowrap">
              EDIT_PROFILE
            </button>
            <button className="bg-zinc-900 text-white p-2.5 hover:bg-zinc-800 transition-colors shrink-0">
              <Activity className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Technical Stats Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-100 border border-zinc-100 mb-10 sm:mb-16">
          {[
            { label: 'NODE_COUNT', value: filteredNFTs.length },
            { label: 'TOTAL_VALUE', value: filteredNFTs.reduce((acc, nft) => acc + parseFloat(nft.price), 0).toFixed(2) + ' ETH' },
            { label: 'LISTED', value: filteredNFTs.filter(nft => nft.isListed).length },
            { label: 'CREATED', value: nfts.filter((n: NFTItem) => n.creator.toLowerCase() === (profileAddress || '').toLowerCase()).length },
          ].map((stat, i) => (
            <div key={i} className="bg-white p-4 sm:p-6">
              <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-base sm:text-lg font-black text-zinc-900 tracking-tight">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-zinc-100 mb-8 sm:mb-12 overflow-x-auto scrollbar-hide">
          {[
            { id: 'collected' as const, label: 'CATALOGED_NODES', icon: Grid, count: filteredNFTs.length },
            { id: 'created' as const, label: 'MINTED_ASSETS', icon: ShoppingBag, count: nfts.filter((n: NFTItem) => n.creator.toLowerCase() === (profileAddress || '').toLowerCase()).length },
            { id: 'favorited' as const, label: 'WATCHLIST', icon: Heart, count: 0 },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 sm:gap-3 px-4 sm:px-8 py-4 sm:py-5 border-b-2 transition-all whitespace-nowrap font-black text-[10px] uppercase tracking-[0.2em] ${
                activeTab === tab.id 
                  ? 'border-zinc-900 text-zinc-900' 
                  : 'border-transparent text-zinc-400 hover:text-zinc-600'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.id === 'collected' ? 'NODES' : tab.id === 'created' ? 'MINTED' : 'WATCHLIST'}</span>
              <span className="text-[8px] opacity-50">[{tab.count}]</span>
            </button>
          ))}
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="py-20 text-center">
            <Loader2 className="w-10 h-10 animate-spin text-zinc-400 mx-auto mb-4" />
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em]">LOADING_NODE_REGISTRY...</p>
          </div>
        ) : error ? (
          <div className="py-20 text-center border border-zinc-200 bg-zinc-50">
            <p className="text-[10px] font-black text-rose-500 uppercase tracking-[0.3em] mb-2">SYNC_ERROR</p>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">{error}</p>
          </div>
        ) : userNFTs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-1 bg-zinc-100 border border-zinc-100 pb-20 sm:pb-32">
            {userNFTs.map((nft) => (
              <NFTCard key={nft.id} {...nft} isListed={nft.isListed} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center border border-zinc-200 bg-zinc-50">
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em] mb-2">NO_NODES_FOUND</p>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">
              {activeTab === 'collected' ? 'No assets in this portfolio' : 
               activeTab === 'created' ? 'No minted assets found' : 'No watchlisted items'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
