'use client';

import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { useAccount } from 'wagmi';
import { useIPFSUpload } from '@/hooks/useIPFSUpload';
import { useMarketplace } from '@/hooks/useMarketplace';
import { 
  Upload, Plus, Trash2, GripVertical, X, FileImage, 
  FileVideo, FileAudio, AlertCircle, Check, Terminal,
  Cpu, Database, Shield, Activity
} from 'lucide-react';
import { CustomConnectButton } from '@/components/ui/ConnectButton';

interface Attribute {
  id: string;
  trait_type: string;
  value: string;
}

interface MintFormData {
  name: string;
  description: string;
  price: string;
  royalties: string;
  collection: string;
  externalLink: string;
}

export default function CreateNFTPage() {
  const { address, isConnected } = useAccount();
  const { uploadFileToIPFS, uploadMetadataToIPFS, uploadState } = useIPFSUpload();
  const { mintNFT, txState } = useMarketplace();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const isProcessing = uploadState.status === 'uploading' || txState.isLoading;
  const isComplete = uploadState.status === 'success' && txState.isSuccess;
  
  const [formData, setFormData] = useState<MintFormData>({
    name: '',
    description: '',
    price: '',
    royalties: '10',
    collection: '',
    externalLink: '',
  });

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [activeStep, setActiveStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [mintStatus, setMintStatus] = useState<'idle' | 'uploading' | 'minting' | 'success' | 'error'>('idle');
  const [transactionHash, setTransactionHash] = useState<string | null>(null);

  const handleFileSelect = useCallback((file: File) => {
    if (file.size > 100 * 1024 * 1024) {
      setErrors({ file: 'File size exceeds 100MB limit' });
      return;
    }
    
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'audio/mpeg'];
    if (!validTypes.includes(file.type)) {
      setErrors({ file: 'Invalid file type. Supported: JPG, PNG, GIF, WEBP, MP4, MP3' });
      return;
    }

    setUploadedFile(file);
    setErrors({});
    
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const removeFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setUploadedFile(null);
    setPreviewUrl(null);
  };

  const addAttribute = () => {
    setAttributes([...attributes, { id: Date.now().toString(), trait_type: '', value: '' }]);
  };

  const updateAttribute = (id: string, field: keyof Attribute, value: string) => {
    setAttributes(attributes.map(attr => 
      attr.id === id ? { ...attr, [field]: value } : attr
    ));
  };

  const removeAttribute = (id: string) => {
    setAttributes(attributes.filter(attr => attr.id !== id));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!uploadedFile) newErrors.file = 'Asset file required';
    if (!formData.name.trim()) newErrors.name = 'Node identifier required';
    if (!formData.description.trim()) newErrors.description = 'Asset description required';
    if (!formData.price || parseFloat(formData.price) < 0) newErrors.price = 'Valid settlement value required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !validateForm() || !uploadedFile) return;
    
    setMintStatus('uploading');
    
    try {
      // Step 1: Upload file to IPFS
      const fileUrl = await uploadFileToIPFS(uploadedFile);
      if (!fileUrl) {
        setMintStatus('error');
        return;
      }
      
      // Step 2: Upload metadata to IPFS
      const metadata = {
        name: formData.name,
        description: formData.description,
        image: fileUrl,
        external_url: formData.externalLink || undefined,
        attributes: attributes
          .filter(attr => attr.trait_type && attr.value)
          .map(attr => ({
            trait_type: attr.trait_type,
            value: attr.value,
          })),
      };
      
      const metadataUri = await uploadMetadataToIPFS(metadata);
      if (!metadataUri) {
        setMintStatus('error');
        return;
      }
      
      // Step 3: Mint the NFT
      setMintStatus('minting');
      const hash = await mintNFT(metadataUri, formData.price);
      
      if (hash) {
        setTransactionHash(hash);
        setMintStatus('success');
        
        // Add to database
        await fetch('/api/nfts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tokenId: Math.floor(Math.random() * 1000000).toString(),
            name: formData.name,
            description: formData.description,
            image: fileUrl,
            collection: formData.collection || 'Uncategorized',
            creator: address,
            owner: address,
            price: formData.price,
            currency: 'ETH',
            isListed: false,
            attributes: attributes.filter(attr => attr.trait_type && attr.value),
          }),
        });
      } else {
        setMintStatus('error');
      }
    } catch (err) {
      console.error('Mint error:', err);
      setMintStatus('error');
    }
  };

  const getFileIcon = () => {
    if (!uploadedFile) return <FileImage className="w-8 h-8" />;
    if (uploadedFile.type.startsWith('video/')) return <FileVideo className="w-8 h-8" />;
    if (uploadedFile.type.startsWith('audio/')) return <FileAudio className="w-8 h-8" />;
    return <FileImage className="w-8 h-8" />;
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-white font-mono flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 bg-zinc-100 border border-zinc-200 flex items-center justify-center mx-auto mb-8">
            <Terminal className="w-10 h-10 text-zinc-400" />
          </div>
          <h1 className="text-2xl font-black text-zinc-900 uppercase tracking-tighter mb-4">
            NODE_DEPLOYMENT
          </h1>
          <p className="text-sm text-zinc-500 uppercase tracking-wider mb-8">
            Connect your wallet to mint sovereign digital assets to the blockchain
          </p>
          <CustomConnectButton />
          <div className="mt-12 pt-8 border-t border-zinc-200">
            <div className="flex items-center justify-center gap-2 text-zinc-400">
              <Shield className="w-4 h-4" />
              <span className="text-[10px] uppercase tracking-widest">
                Web3 Authentication Required
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-mono overflow-x-hidden">
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-20">
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 text-white text-[10px] uppercase tracking-[0.3em] mb-6">
            <Cpu className="w-3 h-3" />
            DEPLOYMENT_v1.0 // MINT_PROTOCOL
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter mb-4 sm:mb-6 text-zinc-900 uppercase leading-[0.9]">
            NODE_DEPLOYMENT
          </h1>
          <p className="text-zinc-500 text-xs uppercase tracking-[0.2em] leading-loose max-w-2xl border-l-2 border-zinc-900 pl-4 sm:pl-6">
            Initialize sovereign digital assets on-chain. Upload high-fidelity media, 
            define technical specifications, and execute minting protocols.
          </p>
        </div>
      </div>

      <div className="border-y border-zinc-200 bg-zinc-50/50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex">
            {[
              { id: 1, label: 'ASSET_UPLOAD', icon: Upload },
              { id: 2, label: 'METADATA_CONFIG', icon: Database },
              { id: 3, label: 'EXECUTE_MINT', icon: Activity },
            ].map((step, index) => (
              <button
                key={step.id}
                onClick={() => setActiveStep(step.id)}
                className={`flex-1 flex items-center justify-center gap-2 sm:gap-3 py-4 sm:py-6 text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all ${
                  activeStep === step.id 
                    ? 'bg-zinc-900 text-white' 
                    : 'text-zinc-400 hover:text-zinc-900'
                } ${index > 0 ? 'border-l border-zinc-200' : ''}`}
              >
                <step.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">{step.label}</span>
                <span className="sm:hidden">{index + 1}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <form onSubmit={handleMint} className="max-w-4xl">
          
          {activeStep === 1 && (
            <div className="space-y-6 sm:space-y-8">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-zinc-900 uppercase tracking-tighter mb-2">
                  UPLOAD_MEDIA_ASSET
                </h2>
                <p className="text-zinc-400 text-[10px] uppercase tracking-widest">
                  Drag and drop or select high-fidelity media files
                </p>
              </div>

              {!uploadedFile ? (
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => fileInputRef.current?.click()}
                  className={`group relative border-2 border-dashed transition-all cursor-pointer ${
                    isDragging 
                      ? 'border-zinc-900 bg-zinc-100' 
                      : 'border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*,audio/*"
                    onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                    className="hidden"
                  />
                  <div className="p-12 sm:p-20 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-zinc-100 flex items-center justify-center mb-4 sm:mb-6 group-hover:bg-zinc-200 transition-colors">
                      <Upload className="w-6 h-6 sm:w-8 sm:h-8 text-zinc-400" />
                    </div>
                    <p className="text-base sm:text-lg font-black text-zinc-900 uppercase tracking-tighter mb-2">
                      DROP_ASSETS_HERE
                    </p>
                    <p className="text-zinc-400 text-[10px] sm:text-xs uppercase tracking-widest">
                      JPG, PNG, GIF, WEBP, MP4, MP3 (Max 100MB)
                    </p>
                  </div>
                </div>
              ) : (
                <div className="border border-zinc-200 p-4 sm:p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 bg-zinc-100 flex items-center justify-center shrink-0">
                      {previewUrl ? (
                        <Image 
                          src={previewUrl} 
                          alt="Preview" 
                          width={96} 
                          height={96} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        getFileIcon()
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-black text-zinc-900 uppercase tracking-tight truncate">
                        {uploadedFile.name}
                      </p>
                      <p className="text-zinc-400 text-[10px] uppercase tracking-widest mt-1">
                        {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB // {uploadedFile.type.toUpperCase()}
                      </p>
                      <div className="flex items-center gap-2 mt-3">
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-wider">
                          <Check className="w-3 h-3" />
                          UPLOADED
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeFile}
                      className="p-2 text-zinc-400 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  </div>
                </div>
              )}

              {errors.file && (
                <div className="flex items-center gap-2 text-rose-500 text-xs uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4" />
                  {errors.file}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  disabled={!uploadedFile}
                  className="btn-create py-3 px-6 sm:py-4 sm:px-8 text-[10px] sm:text-xs tracking-[0.2em] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  CONTINUE // METADATA_CONFIG
                </button>
              </div>
            </div>
          )}

          {activeStep === 2 && (
            <div className="space-y-8 sm:space-y-12">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-zinc-900 uppercase tracking-tighter mb-2">
                  METADATA_CONFIGURATION
                </h2>
                <p className="text-zinc-400 text-[10px] uppercase tracking-widest">
                  Define asset properties and technical specifications
                </p>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                      NODE_IDENTIFIER *
                    </label>
                    <input
                      required
                      className="w-full bg-zinc-50 border border-zinc-200 px-4 py-3 sm:px-5 sm:py-4 text-sm text-zinc-900 focus:border-zinc-900 outline-none font-bold transition-all placeholder:text-zinc-300 uppercase tracking-wider"
                      placeholder="e.g. 'CYBER_NODE_001'"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                    {errors.name && (
                      <p className="text-rose-500 text-[10px] uppercase tracking-wider">{errors.name}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                      COLLECTION_TAG
                    </label>
                    <input
                      className="w-full bg-zinc-50 border border-zinc-200 px-4 py-3 sm:px-5 sm:py-4 text-sm text-zinc-900 focus:border-zinc-900 outline-none font-bold transition-all placeholder:text-zinc-300 uppercase tracking-wider"
                      placeholder="e.g. 'CYBER_HORIZONS'"
                      value={formData.collection}
                      onChange={(e) => setFormData({ ...formData, collection: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                    ASSET_DESCRIPTION *
                  </label>
                  <textarea
                    rows={4}
                    className="w-full bg-zinc-50 border border-zinc-200 px-4 py-3 sm:px-5 sm:py-4 text-sm text-zinc-900 focus:border-zinc-900 outline-none font-bold transition-all placeholder:text-zinc-300 uppercase tracking-wider resize-none"
                    placeholder="DESCRIBE_ASSET_PROPERTIES_AND_ORIGIN..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                  {errors.description && (
                    <p className="text-rose-500 text-[10px] uppercase tracking-wider">{errors.description}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                      SETTLEMENT_VALUE (ETH) *
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.001"
                        required
                        className="w-full bg-zinc-50 border border-zinc-200 px-4 py-3 sm:px-5 sm:py-4 text-sm text-zinc-900 focus:border-zinc-900 outline-none font-bold transition-all placeholder:text-zinc-300"
                        placeholder="0.00"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 text-xs font-black">ETH</div>
                    </div>
                    {errors.price && (
                      <p className="text-rose-500 text-[10px] uppercase tracking-wider">{errors.price}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                      CREATOR_ROYALTIES (%)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="50"
                        className="w-full bg-zinc-50 border border-zinc-200 px-4 py-3 sm:px-5 sm:py-4 text-sm text-zinc-900 focus:border-zinc-900 outline-none font-bold transition-all placeholder:text-zinc-300"
                        placeholder="10"
                        value={formData.royalties}
                        onChange={(e) => setFormData({ ...formData, royalties: e.target.value })}
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 text-xs font-black">%</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                    EXTERNAL_REFERENCE_URL
                  </label>
                  <input
                    type="url"
                    className="w-full bg-zinc-50 border border-zinc-200 px-4 py-3 sm:px-5 sm:py-4 text-sm text-zinc-900 focus:border-zinc-900 outline-none font-bold transition-all placeholder:text-zinc-300"
                    placeholder="https://protocol.reference/metadata"
                    value={formData.externalLink}
                    onChange={(e) => setFormData({ ...formData, externalLink: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-black text-zinc-900 uppercase tracking-wider">
                      TECHNICAL_SPECIFICATIONS
                    </h3>
                    <p className="text-zinc-400 text-[10px] uppercase tracking-widest mt-1">
                      Define attribute metadata for the asset
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addAttribute}
                    className="flex items-center gap-2 px-3 py-2 bg-zinc-900 text-white text-[10px] font-black uppercase tracking-wider hover:bg-zinc-800 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    ADD_SPEC
                  </button>
                </div>

                {attributes.length === 0 ? (
                  <div className="border border-dashed border-zinc-200 p-8 text-center">
                    <p className="text-zinc-400 text-xs uppercase tracking-widest">
                      No specifications defined. Add attributes to enhance discoverability.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {attributes.map((attr, index) => (
                      <div 
                        key={attr.id} 
                        className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 border border-zinc-200 bg-zinc-50/50"
                      >
                        <GripVertical className="w-4 h-4 text-zinc-300 hidden sm:block" />
                        <span className="text-zinc-300 text-xs font-black w-6 text-center">
                          {(index + 1).toString().padStart(2, '0')}
                        </span>
                        <input
                          placeholder="TRAIT_TYPE"
                          className="flex-1 bg-white border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 outline-none font-bold uppercase tracking-wider"
                          value={attr.trait_type}
                          onChange={(e) => updateAttribute(attr.id, 'trait_type', e.target.value)}
                        />
                        <input
                          placeholder="VALUE"
                          className="flex-1 bg-white border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 outline-none font-bold uppercase tracking-wider"
                          value={attr.value}
                          onChange={(e) => updateAttribute(attr.id, 'value', e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={() => removeAttribute(attr.id)}
                          className="p-2 text-zinc-400 hover:text-rose-500 transition-colors shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="btn-outline py-3 px-6 sm:py-4 sm:px-8 text-[10px] sm:text-xs tracking-[0.2em]"
                >
                  BACK // UPLOAD
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  className="btn-create py-3 px-6 sm:py-4 sm:px-8 text-[10px] sm:text-xs tracking-[0.2em]"
                >
                  REVIEW // EXECUTE
                </button>
              </div>
            </div>
          )}

          {activeStep === 3 && (
            <div className="space-y-8 sm:space-y-12">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-zinc-900 uppercase tracking-tighter mb-2">
                  DEPLOYMENT_PREVIEW
                </h2>
                <p className="text-zinc-400 text-[10px] uppercase tracking-widest">
                  Review asset configuration before blockchain execution
                </p>
              </div>

              <div className="border border-zinc-200 bg-zinc-50/30">
                <div className="p-4 sm:p-6 border-b border-zinc-200">
                  <div className="flex items-center gap-2 text-zinc-400 text-[10px] font-black uppercase tracking-widest mb-2">
                    <Shield className="w-3.5 h-3.5 text-zinc-900" />
                    ASSET_MANIFEST
                  </div>
                </div>
                
                <div className="p-4 sm:p-6 space-y-6">
                  {previewUrl && (
                    <div className="aspect-video bg-zinc-100 relative overflow-hidden">
                      <Image 
                        src={previewUrl} 
                        alt="Asset Preview" 
                        fill 
                        className="object-cover"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest mb-1">NODE_IDENTIFIER</p>
                      <p className="text-sm font-black text-zinc-900 uppercase tracking-tight">{formData.name || '—'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest mb-1">COLLECTION</p>
                      <p className="text-sm font-black text-zinc-900 uppercase tracking-tight">{formData.collection || 'UNCATEGORIZED'}</p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest mb-1">DESCRIPTION</p>
                      <p className="text-xs text-zinc-600 uppercase tracking-wider">{formData.description || '—'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest mb-1">SETTLEMENT_VALUE</p>
                      <p className="text-lg font-black text-zinc-900 tracking-tight">{formData.price || '0'} ETH</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest mb-1">ROYALTIES</p>
                      <p className="text-lg font-black text-zinc-900 tracking-tight">{formData.royalties}%</p>
                    </div>
                  </div>

                  {attributes.length > 0 && (
                    <div className="border-t border-zinc-200 pt-4">
                      <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest mb-3">TECHNICAL_SPECIFICATIONS</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {attributes.map((attr) => (
                          <div key={attr.id} className="bg-white border border-zinc-200 p-3">
                            <p className="text-[8px] text-zinc-400 font-black uppercase tracking-widest">{attr.trait_type}</p>
                            <p className="text-xs font-black text-zinc-900 uppercase tracking-wider">{attr.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {uploadedFile && (
                    <div className="border-t border-zinc-200 pt-4">
                      <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest mb-2">MEDIA_FILE</p>
                      <p className="text-xs font-black text-zinc-900 uppercase tracking-tight">{uploadedFile.name}</p>
                      <p className="text-[10px] text-zinc-400 uppercase tracking-wider">
                        {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB // {uploadedFile.type.toUpperCase()}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-zinc-900 text-white p-4 sm:p-6">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest mb-4 text-zinc-400">
                  <Database className="w-3.5 h-3.5" />
                  BLOCKCHAIN_PARAMETERS
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-zinc-500 uppercase tracking-wider">DEPLOYER:</span>
                    <span className="ml-2 font-mono uppercase tracking-tight">{address?.slice(0, 20)}...</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 uppercase tracking-wider">NETWORK:</span>
                    <span className="ml-2 uppercase tracking-tight">ETHEREUM_MAINNET</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 uppercase tracking-wider">GAS_ESTIMATE:</span>
                    <span className="ml-2 uppercase tracking-tight">~150,000 UNITS</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 uppercase tracking-wider">STANDARD:</span>
                    <span className="ml-2 uppercase tracking-tight">ERC-721</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="btn-outline py-3 px-6 sm:py-4 sm:px-8 text-[10px] sm:text-xs tracking-[0.2em]"
                >
                  BACK // CONFIG
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="btn-create py-4 px-8 sm:py-5 sm:px-12 text-xs sm:text-sm tracking-[0.3em] flex items-center justify-center gap-2 sm:gap-3 disabled:opacity-50"
                >
                  {mintStatus === 'uploading' ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      UPLOADING_IPFS...
                    </>
                  ) : mintStatus === 'minting' ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      EXECUTING_MINT...
                    </>
                  ) : (
                    <>
                      <Cpu className="w-4 h-4 sm:w-5 sm:h-5" />
                      EXECUTE_MINT
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {mintStatus === 'success' && (
            <div className="border border-zinc-200 p-6 sm:p-10 text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-500 flex items-center justify-center mx-auto mb-6">
                <Check className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-zinc-900 uppercase tracking-tighter mb-2">
                DEPLOYMENT_SUCCESSFUL
              </h3>
              <p className="text-zinc-500 text-xs uppercase tracking-widest mb-6">
                Asset successfully minted and cataloged on-chain
              </p>
              {transactionHash && (
                <div className="bg-zinc-100 p-4 mb-6">
                  <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest mb-1">TRANSACTION_HASH</p>
                  <p className="text-xs font-mono text-zinc-900 uppercase tracking-tight truncate">{transactionHash}</p>
                </div>
              )}
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => window.location.href = '/explore'}
                  className="btn-outline py-3 px-6 text-[10px] tracking-[0.2em]"
                >
                  VIEW_EXPLORE
                </button>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="btn-create py-3 px-6 text-[10px] tracking-[0.2em]"
                >
                  MINT_ANOTHER
                </button>
              </div>
            </div>
          )}

          {mintStatus === 'error' && (
            <div className="border border-rose-200 bg-rose-50 p-6 sm:p-10 text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-rose-500 flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-zinc-900 uppercase tracking-tighter mb-2">
                DEPLOYMENT_FAILED
              </h3>
              <p className="text-rose-600 text-xs uppercase tracking-widest mb-6">
                {uploadState.error || txState.error || 'An error occurred during deployment'}
              </p>
              <button
                type="button"
                onClick={() => setMintStatus('idle')}
                className="btn-outline py-3 px-6 text-[10px] tracking-[0.2em]"
              >
                RETRY_DEPLOYMENT
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

