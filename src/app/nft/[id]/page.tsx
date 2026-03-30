'use client';

import { use, useState } from 'react';
import { useAccount } from 'wagmi';
import Image from 'next/image';
import { useSingleNFT } from '@/hooks/useNFTOperations';
import { useMarketplace } from '@/hooks/useMarketplace';
import { Clock, Tag, ShieldCheck, History, Info, HelpCircle, Activity, Database, Fingerprint, Loader2, AlertCircle, Check } from 'lucide-react';
import Link from 'next/link';

export default function NFTDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: nftId } = use(params);
  const { address } = useAccount();
  const { nft, isLoading: nftLoading, error: nftError, updateNFT } = useSingleNFT(nftId);
  const { buyNFT, txState, resetState } = useMarketplace();
  
  const [buyStatus, setBuyStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleBuy = async () => {
    if (!nft || !address || !nft.isListed) return;
    
    setBuyStatus('processing');
    resetState();
    
    // Use placeholder contract address - in production this would be the actual NFT contract
    const nftContract = '0x0000000000000000000000000000000000000000' as `0x${string}`;
    const tokenId = BigInt(nft.tokenId || nft.id);
    
    const hash = await buyNFT(nftContract, tokenId, nft.price);
    
    if (hash) {
      // Update NFT ownership in database
      await updateNFT({
        owner: address,
        isListed: false,
      });
      setBuyStatus('success');
      setShowSuccessModal(true);
    } else {
      setBuyStatus('error');
    }
  };

  if (nftLoading) {
    return (
      <div className="container mx-auto px-4 sm:px-6 py-20 bg-white font-mono">
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <Loader2 className="w-12 h-12 animate-spin text-zinc-400 mb-4" />
          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em]">LOADING_NODE_DATA...</p>
        </div>
      </div>
    );
  }

  if (nftError || !nft) {
    return (
      <div className="container mx-auto px-4 sm:px-6 py-20 bg-white font-mono">
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
          <p className="text-lg font-black text-zinc-900 uppercase tracking-tighter mb-2">NODE_NOT_FOUND</p>
          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-6">
            {nftError || 'The requested asset could not be located in the registry'}
          </p>
          <Link href="/explore" className="btn-outline py-3 px-6 text-[10px] tracking-[0.2em]">
            RETURN_TO_EXPLORE
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = address?.toLowerCase() === nft.owner.toLowerCase();
  const formattedPrice = parseFloat(nft.price).toFixed(3);

  return (
    <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-20 bg-white font-mono overflow-x-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
        {/* Left: Image Container */}
        <div className="lg:col-span-7">
          <div className="group relative aspect-square bg-zinc-50 border border-zinc-200 p-1">
            <div className="relative w-full h-full">
              <Image
                src={nft.image}
                alt={nft.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 70vw, 800px"
                className="object-cover transition-all duration-1000"
                priority
              />
            </div>
            
            {/* Technical Overlay */}
            <div className="absolute top-4 right-4 sm:top-8 sm:right-8 bg-zinc-900 text-white px-3 py-2 sm:px-4 flex items-center gap-2 max-w-[calc(100%-2rem)]">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shrink-0" />
              <span className="text-[8px] sm:text-[10px] font-black tracking-[0.2em] uppercase truncate">PROT_VERIFIED // 0x{nft.id.padStart(4, '0')}</span>
            </div>

            <div className="absolute bottom-4 left-4 sm:bottom-8 sm:left-8 flex flex-col gap-1 text-[8px] sm:text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
              <span>SCANNING_NODE... OK</span>
              <span>METADATA_FETCH... OK</span>
              <span>PROVENANCE_SYNC... OK</span>
            </div>
          </div>

          {/* Technical Protocol Section */}
          <div className="mt-8 sm:mt-12 p-6 sm:p-10 border border-zinc-100 bg-zinc-50/50">
            <h3 className="text-xs font-black mb-6 sm:mb-8 flex items-center gap-3 text-zinc-900 uppercase tracking-[0.3em]">
              <Database className="w-4 h-4 shrink-0" />
              PROTOCOL_OPERATIONS
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 sm:gap-x-12 gap-y-6 sm:gap-y-8">
              <div className="space-y-3">
                <div className="text-[10px] text-zinc-400 font-black tracking-widest uppercase">01 // AUTH_SYNC</div>
                <h4 className="font-black text-xs text-zinc-900 uppercase tracking-wider">WALLET_INTEGRATION</h4>
                <p className="text-[10px] text-zinc-500 leading-relaxed uppercase tracking-tighter">Initialize secure handshake with cryptographic provider (MetaMask/WalletConnect) for node access.</p>
              </div>
              <div className="space-y-3">
                <div className="text-[10px] text-zinc-400 font-black tracking-widest uppercase">02 // ASSET_RESOLVE</div>
                <h4 className="font-black text-xs text-zinc-900 uppercase tracking-wider">CATALOG_SELECTION</h4>
                <p className="text-[10px] text-zinc-500 leading-relaxed uppercase tracking-tighter">Locate unique high-fidelity digital assets verified via decentralized ledger consensus.</p>
              </div>
              <div className="space-y-3">
                <div className="text-[10px] text-zinc-400 font-black tracking-widest uppercase">03 // EXECUTION</div>
                <h4 className="font-black text-xs text-zinc-900 uppercase tracking-wider">TRANSACTION_FINALITY</h4>
                <p className="text-[10px] text-zinc-500 leading-relaxed uppercase tracking-tighter">Execute buy/bid protocol to establish immutable ownership record on-chain.</p>
              </div>
              <div className="space-y-3">
                <div className="text-[10px] text-zinc-400 font-black tracking-widest uppercase">04 // PROVENANCE</div>
                <h4 className="font-black text-xs text-zinc-900 uppercase tracking-wider">OWNERSHIP_TRANSFER</h4>
                <p className="text-[10px] text-zinc-500 leading-relaxed uppercase tracking-tighter">Post-execution node transfer ensures sovereign control of acquired asset.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Info & Actions */}
        <div className="lg:col-span-5 flex flex-col gap-8 sm:gap-12">
          <div>
            <div className="inline-flex items-center gap-2 text-zinc-400 text-[10px] font-black uppercase tracking-[0.4em] mb-4 truncate max-w-full">
              <Fingerprint className="w-3.5 h-3.5 text-zinc-900 shrink-0" />
              <span className="truncate">{nft.collection} // NODE_ID_{nft.id.padStart(4, '0')}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-4 sm:mb-6 text-zinc-900 tracking-tighter uppercase leading-[0.9]">{nft.name}</h1>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 mb-6 sm:mb-8 text-[10px] font-black uppercase tracking-widest">
              <div className="flex items-center gap-2">
                <span className="text-zinc-400">CREATOR:</span>
                <span className="text-zinc-900 underline decoration-zinc-200 underline-offset-4 truncate max-w-[120px]">{nft.creator.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-zinc-400">OWNER:</span>
                <span className="text-zinc-900 underline decoration-zinc-200 underline-offset-4 truncate max-w-[120px]">{nft.owner.name}</span>
              </div>
            </div>
            <p className="text-zinc-500 text-xs leading-loose uppercase tracking-wider border-l-2 border-zinc-900 pl-4 sm:pl-6">{nft.description}</p>
          </div>

          <div className="border border-zinc-200 p-6 sm:p-10 bg-zinc-50">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-start mb-8 sm:mb-12 gap-4 sm:gap-0">
              <div>
                <p className="text-zinc-400 font-black uppercase tracking-[0.3em] text-[10px] mb-4">ESTIMATED_SETTLEMENT</p>
                <div className="flex flex-col gap-1">
                  <span className="text-3xl sm:text-5xl font-black text-zinc-900 tracking-tighter">{nft.price} {nft.currency}</span>
                  <span className="text-zinc-400 font-black text-xs tracking-widest">≈ ${(parseFloat(nft.price) * 2234.47).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} USD</span>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-zinc-400 font-black uppercase tracking-[0.3em] text-[10px] mb-4 flex items-center sm:justify-end gap-2">
                  <Activity className="w-3 h-3 text-zinc-900" />
                  TTL
                </p>
                <div className="font-black text-xl sm:text-2xl text-zinc-900 tracking-tight">
                  12:45:02:88
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {isOwner ? (
                <>
                  <button 
                    onClick={() => {/* List for sale functionality */}}
                    className="btn-create py-4 sm:py-6 text-xs sm:text-sm tracking-[0.3em] flex items-center justify-center gap-2 sm:gap-4"
                  >
                    LIST_FOR_SALE
                  </button>
                  <button 
                    className="btn-outline py-4 sm:py-5 text-xs sm:text-sm tracking-[0.3em] bg-white"
                  >
                    EDIT_LISTING
                  </button>
                </>
              ) : nft.isListed ? (
                <>
                  <button 
                    onClick={handleBuy}
                    disabled={buyStatus === 'processing' || !address}
                    className="btn-create py-4 sm:py-6 text-xs sm:text-sm tracking-[0.3em] flex items-center justify-center gap-2 sm:gap-4 disabled:opacity-50"
                  >
                    {buyStatus === 'processing' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        EXECUTING...
                      </>
                    ) : (
                      <>
                        EXECUTE_BUY // {formattedPrice} ETH
                      </>
                    )}
                  </button>
                  <button 
                    className="btn-outline py-4 sm:py-5 text-xs sm:text-sm tracking-[0.3em] bg-white"
                  >
                    INIT_BID_PROTOCOL
                  </button>
                </>
              ) : (
                <div className="bg-zinc-100 p-4 text-center">
                  <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                    NOT_AVAILABLE_FOR_PURCHASE
                  </p>
                </div>
              )}
            </div>
            
            {buyStatus === 'error' && (
              <div className="bg-rose-50 border border-rose-200 p-3 text-center">
                <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest">
                  {txState.error || 'TRANSACTION_FAILED'}
                </p>
              </div>
            )}
            
            <div className="mt-6 sm:mt-8 flex items-center justify-center gap-2 sm:gap-4 text-[10px] text-zinc-300 font-black tracking-widest uppercase">
              <Info className="w-3 h-3 shrink-0" />
              <span className="text-center">NETWORK_FEES_CALCULATED_ON_CHAIN</span>
            </div>
          </div>

          {/* Success Modal */}
          {showSuccessModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white p-8 sm:p-12 max-w-md w-full text-center border border-zinc-200">
                <div className="w-16 h-16 bg-emerald-500 flex items-center justify-center mx-auto mb-6">
                  <Check className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-black text-zinc-900 uppercase tracking-tighter mb-2">
                  PURCHASE_SUCCESSFUL
                </h3>
                <p className="text-zinc-500 text-xs uppercase tracking-widest mb-6">
                  Asset ownership transferred successfully
                </p>
                {txState.hash && (
                  <div className="bg-zinc-100 p-3 mb-6">
                    <p className="text-[8px] text-zinc-400 font-black uppercase tracking-widest mb-1">TX_HASH</p>
                    <p className="text-xs font-mono text-zinc-900 truncate">{txState.hash}</p>
                  </div>
                )}
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowSuccessModal(false)}
                    className="btn-outline py-3 px-6 text-[10px] tracking-[0.2em] flex-1"
                  >
                    CLOSE
                  </button>
                  <Link
                    href="/profile"
                    className="btn-create py-3 px-6 text-[10px] tracking-[0.2em] flex-1 text-center"
                  >
                    VIEW_PROFILE
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Technical Specifications */}
          <div className="space-y-6 sm:space-y-8">
            <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.4em] flex items-center gap-3">
              <Database className="w-4 h-4 text-zinc-900 shrink-0" />
              TECHNICAL_SPECIFICATIONS
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {nft.attributes.map((attr: { trait_type: string; value: string; rarity: string }, i: number) => (
                <div key={i} className="flex items-center justify-between p-4 border border-zinc-100 hover:bg-zinc-50 transition-colors group">
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <span className="text-[8px] text-zinc-400 font-black uppercase tracking-widest">{attr.trait_type}</span>
                    <span className="text-xs font-black text-zinc-900 uppercase tracking-wider truncate">{attr.value}</span>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <span className="text-[10px] font-black text-zinc-200 group-hover:text-zinc-400 transition-colors">{attr.rarity} FREQ</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
