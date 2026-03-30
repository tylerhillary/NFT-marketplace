'use client';

import { useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useRouter } from 'next/navigation';
import { User, Wallet } from 'lucide-react';
import { CustomConnectButton } from '@/components/ui/ConnectButton';

export default function ProfilePage() {
  const { address, isConnected } = useAccount();
  const router = useRouter();

  useEffect(() => {
    if (isConnected && address) {
      router.push(`/profile/${address}`);
    }
  }, [isConnected, address, router]);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 bg-zinc-100 rounded-2xl flex items-center justify-center mx-auto mb-8">
          <User className="w-10 h-10 text-zinc-400" />
        </div>
        <h1 className="text-2xl font-mono font-black text-zinc-900 uppercase tracking-tighter mb-4">
          NODE_PROFILE
        </h1>
        <p className="text-sm text-zinc-500 font-mono uppercase tracking-wider mb-8">
          Connect your wallet to view your digital assets and portfolio
        </p>
        <div className="flex justify-center">
          <CustomConnectButton />
        </div>
        <div className="mt-12 pt-8 border-t border-zinc-200">
          <div className="flex items-center justify-center gap-2 text-zinc-400">
            <Wallet className="w-4 h-4" />
            <span className="text-[10px] font-mono uppercase tracking-widest">
              Web3 Authentication Required
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
