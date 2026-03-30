import Link from 'next/link';
import Image from 'next/image';
import { Clock, Heart } from 'lucide-react';

export interface NFTCardProps {
  id: string;
  name: string;
  collection: string;
  price: string;
  currency: string;
  image: string;
  isListed: boolean;
  author?: {
    name: string;
    avatar: string;
  };
  timeLeft?: string;
  likes?: number;
}

export const NFTCard = ({ 
  id, name, price, currency, image, author = { name: 'ANONYMOUS', avatar: '/img/placeholder.jpg' }, timeLeft, likes 
}: NFTCardProps) => {
  return (
    <Link href={`/nft/${id}`} className="card-container group block">
      <div className="aspect-square relative overflow-hidden bg-zinc-50 border-b border-zinc-100">
        <Image
          src={image}
          alt={name}
          fill
          className="object-cover transition-all duration-700"
        />
        {timeLeft && (
          <div className="absolute top-0 left-0 bg-zinc-900 text-white px-3 py-1 font-mono text-[10px] uppercase tracking-widest">
            {timeLeft}
          </div>
        )}
      </div>
      <div className="p-6 space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-mono font-black text-xs uppercase tracking-wider text-zinc-900 group-hover:text-zinc-500 transition-colors line-clamp-1">{name}</h3>
            <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mt-1">PROT_ADDR // {id.padStart(4, '0')}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">PRICE</p>
            <p className="font-mono font-black text-xs text-zinc-900">{price} {currency}</p>
          </div>
        </div>
        
        <div className="pt-4 border-t border-zinc-50 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-zinc-100 border border-zinc-200 overflow-hidden relative">
              <Image src={author.avatar} alt={author.name} fill className="object-cover" />
            </div>
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-tighter">{author.name}</span>
          </div>
          {likes !== undefined && (
            <div className="flex items-center gap-1.5">
              <div className="w-1 h-1 bg-zinc-300" />
              <span className="text-[10px] font-mono text-zinc-400">{likes}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};
