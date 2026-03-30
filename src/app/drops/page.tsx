import { Calendar, Sparkles, Zap, Lock, Cpu } from 'lucide-react';
import Image from 'next/image';

export default function DropsPage() {
  const drops = [
    {
      id: 1,
      name: 'Mechanical Spirits',
      creator: 'Haim Chuwon',
      date: 'MAR_30_2024',
      time: '18:00_UTC',
      image: '/img/631def4e88aee2e711ae6a3547d320c0.jpg',
      count: '5,555',
      tier: 'EXEC_CLASS'
    },
    {
      id: 2,
      name: 'Digital Nomad',
      creator: 'Martina Brito',
      date: 'APR_02_2024',
      time: '15:00_UTC',
      image: '/img/06cbebb51d19f85d59643caf530d1df6.jpg',
      count: '3,333',
      tier: 'GENESIS'
    },
    {
      id: 3,
      name: 'Cyber Horizon Genesis',
      creator: 'Langke Zambo',
      date: 'APR_05_2024',
      time: '20:00_UTC',
      image: '/img/1881fbb0c8d30837ce128c94cc45dc90.jpg',
      count: '1,000',
      tier: 'PROT_LEVEL'
    }
  ];

  return (
    <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-20 font-mono overflow-x-hidden">
      <div className="max-w-4xl mb-12 sm:mb-20">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 text-white text-[10px] uppercase tracking-[0.3em] mb-6 sm:mb-8">
          DEPLOYMENT_v1.0 // FUTURE_NODES
        </div>
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter mb-4 sm:mb-6 text-zinc-900 uppercase leading-[0.9]">
          PROTOCOL_DROPS
        </h1>
        <p className="text-zinc-500 text-xs uppercase tracking-[0.2em] leading-loose max-w-2xl border-l-2 border-zinc-900 pl-4 sm:pl-6">
          Scheduled deployment of high-fidelity asset clusters. 
          All executions verified via cryptographic consensus prior to catalog integration.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1 bg-zinc-200 border border-zinc-200">
        {drops.map((drop) => (
          <div key={drop.id} className="group bg-white overflow-hidden transition-all duration-500">
            <div className="aspect-square relative overflow-hidden">
              <Image 
                src={drop.image} 
                alt={drop.name} 
                fill 
                className="object-cover transition-all duration-1000"
              />
              <div className="absolute top-0 left-0 bg-zinc-900 text-white px-3 sm:px-4 py-2 flex items-center gap-2">
                <Cpu className="w-3 h-3" />
                <span className="text-[10px] font-black tracking-[0.2em] uppercase">{drop.tier}</span>
              </div>
              <div className="absolute bottom-4 right-4 bg-white text-zinc-900 px-3 py-1 text-[10px] font-black uppercase tracking-widest border border-zinc-200">
                {drop.count} NODES
              </div>
            </div>
            <div className="p-6 sm:p-10">
              <div className="flex items-center gap-2 text-zinc-400 font-black text-[10px] uppercase tracking-widest mb-4 sm:mb-6">
                <Calendar className="w-3.5 h-3.5 text-zinc-900 shrink-0" />
                <span className="truncate">{drop.date} // {drop.time}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-zinc-900 mb-2 uppercase tracking-tighter group-hover:text-zinc-500 transition-colors truncate">{drop.name}</h3>
              <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest mb-6 sm:mb-10">
                AUTH_BY // <span className="text-zinc-900 underline underline-offset-4 decoration-zinc-200">{drop.creator}</span>
              </p>
              
              <button className="w-full btn-create py-4 sm:py-5 text-[10px] tracking-[0.3em] font-black">
                SET_REMINDER
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
