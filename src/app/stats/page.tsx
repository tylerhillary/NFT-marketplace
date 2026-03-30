'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Activity, BarChart3, ArrowUpRight, ArrowDownRight, Search, Filter } from 'lucide-react';

const MOCK_STATS = [
  { id: 1, name: 'Bored Ape Yacht Club', volume: 1245.50, floor: 12.4, owners: '6.4k', items: '10k', change: 12.5, category: 'PFPs' },
  { id: 2, name: 'Mutant Ape Yacht Club', volume: 845.20, floor: 4.2, owners: '12.8k', items: '20k', change: -2.1, category: 'PFPs' },
  { id: 3, name: 'Azuki', volume: 645.10, floor: 5.8, owners: '5.1k', items: '10k', change: 5.8, category: 'PFPs' },
  { id: 4, name: 'CloneX', volume: 532.80, floor: 1.2, owners: '9.4k', items: '18.5k', change: 0.4, category: 'PFPs' },
  { id: 5, name: 'Doodles', volume: 412.50, floor: 2.1, owners: '4.9k', items: '10k', change: -1.5, category: 'PFPs' },
  { id: 6, name: 'Cyber Horizons', volume: 312.45, floor: 1.9, owners: '2.1k', items: '5k', change: 8.2, category: 'ART' },
  { id: 7, name: 'Neo Tokyo', volume: 245.30, floor: 0.45, owners: '8.4k', items: '12k', change: -4.5, category: 'GAMING' },
  { id: 8, name: 'Abstract Realms', volume: 188.20, floor: 0.53, owners: '1.5k', items: '3.3k', change: 2.1, category: 'ART' },
];

export default function StatsPage() {
  const [activeTimeframe, setActiveTimeframe] = useState('24H');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'volume', direction: 'desc' });

  const handleSort = (key: string) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
    }));
  };

  const filteredAndSortedStats = useMemo(() => {
    return MOCK_STATS
      .filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => {
        const aValue = a[sortConfig.key as keyof typeof a];
        const bValue = b[sortConfig.key as keyof typeof b];
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortConfig.direction === 'desc' ? bValue - aValue : aValue - bValue;
        }
        return 0;
      });
  }, [searchQuery, sortConfig]);

  return (
    <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-20 font-mono overflow-x-hidden">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mb-12 sm:mb-20"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 text-white text-[10px] uppercase tracking-[0.3em] mb-6 sm:mb-8">
          ANALYTICS_v1.0 // MARKET_DENSITY
        </div>
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter mb-4 sm:mb-6 text-zinc-900 uppercase leading-[0.9]">
          PROTOCOL_STATS
        </h1>
        <p className="text-zinc-500 text-xs uppercase tracking-[0.2em] leading-loose max-w-2xl border-l-2 border-zinc-900 pl-4 sm:pl-6">
          Real-time performance metrics across decentralized node clusters. 
          Tracking liquidity velocity and floor price stabilization protocols.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-px bg-zinc-200 border border-zinc-200 mb-12 sm:mb-20">
        {[
          { label: 'TOTAL_VOLUME_24H', value: '4,285.50 ETH', delta: '+14.2%', status: 'OPTIMAL' },
          { label: 'ACTIVE_PROTOCOLS', value: '12,450', delta: 'LIVE_SYNC', status: 'STABLE' },
          { label: 'AVG_LATENCY', value: '142ms', delta: 'OPTIMAL', status: 'LOW' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 sm:p-10"
          >
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-4">{stat.label}</p>
            <div className="flex items-baseline gap-2 sm:gap-3 flex-wrap">
              <span className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tighter">{stat.value}</span>
              <span className={`${stat.delta.startsWith('+') ? 'text-emerald-500' : 'text-zinc-400'} text-[10px] font-black tracking-widest`}>{stat.delta}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="flex bg-zinc-50 border border-zinc-100 p-1 overflow-x-auto max-w-full">
          {['24H', '7D', '30D', 'ALL'].map((t) => (
            <button 
              key={t}
              onClick={() => setActiveTimeframe(t)}
              className={`px-4 sm:px-6 py-2 text-[10px] font-black tracking-widest transition-all whitespace-nowrap ${activeTimeframe === t ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-900'}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input 
            type="text" 
            placeholder="FILTER_PROTOCOLS..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-50 border border-zinc-200 pl-12 pr-4 py-3 text-[10px] uppercase tracking-widest outline-none focus:border-zinc-900 transition-all"
          />
        </div>
      </div>

      <div className="border border-zinc-200 overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200">
                <th className="px-4 sm:px-8 py-4 sm:py-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">INDEX</th>
                <th 
                  className="px-4 sm:px-8 py-4 sm:py-6 text-[10px] font-black uppercase tracking-widest text-zinc-400 cursor-pointer hover:text-zinc-900 transition-colors"
                  onClick={() => handleSort('name')}
                >
                  PROTOCOL {sortConfig.key === 'name' && (sortConfig.direction === 'desc' ? '↓' : '↑')}
                </th>
                <th 
                  className="px-4 sm:px-8 py-4 sm:py-6 text-[10px] font-black uppercase tracking-widest text-zinc-400 cursor-pointer hover:text-zinc-900 transition-colors"
                  onClick={() => handleSort('volume')}
                >
                  VOLUME {sortConfig.key === 'volume' && (sortConfig.direction === 'desc' ? '↓' : '↑')}
                </th>
                <th 
                  className="px-4 sm:px-8 py-4 sm:py-6 text-[10px] font-black uppercase tracking-widest text-zinc-400 cursor-pointer hover:text-zinc-900 transition-colors"
                  onClick={() => handleSort('floor')}
                >
                  FLOOR {sortConfig.key === 'floor' && (sortConfig.direction === 'desc' ? '↓' : '↑')}
                </th>
                <th className="px-4 sm:px-8 py-4 sm:py-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">HOLDERS</th>
                <th 
                  className="px-4 sm:px-8 py-4 sm:py-6 text-[10px] font-black uppercase tracking-widest text-zinc-400 cursor-pointer hover:text-zinc-900 transition-colors"
                  onClick={() => handleSort('change')}
                >
                  24H {sortConfig.key === 'change' && (sortConfig.direction === 'desc' ? '↓' : '↑')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              <AnimatePresence mode='popLayout'>
                {filteredAndSortedStats.map((item, index) => (
                  <motion.tr 
                    layout
                    key={item.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="hover:bg-zinc-50/50 transition-colors group"
                  >
                    <td className="px-4 sm:px-8 py-4 sm:py-6 text-[10px] font-black text-zinc-300 uppercase tracking-widest">
                      {(index + 1).toString().padStart(2, '0')}
                    </td>
                    <td className="px-4 sm:px-8 py-4 sm:py-6">
                      <div className="flex items-center gap-3 sm:gap-4">
                        <div className="w-8 h-8 bg-zinc-100 border border-zinc-200 shrink-0" />
                        <span className="text-xs font-black text-zinc-900 uppercase tracking-wider group-hover:text-zinc-500 transition-colors truncate max-w-[120px] sm:max-w-none">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-4 sm:px-8 py-4 sm:py-6 text-xs font-black text-zinc-900 tracking-tight">{item.volume.toFixed(2)} ETH</td>
                    <td className="px-4 sm:px-8 py-4 sm:py-6 text-xs font-black text-zinc-900 tracking-tight">{item.floor.toFixed(2)} ETH</td>
                    <td className="px-4 sm:px-8 py-4 sm:py-6 text-[10px] text-zinc-500 font-black uppercase tracking-widest">{item.owners}</td>
                    <td className="px-4 sm:px-8 py-4 sm:py-6">
                      <div className={`flex items-center gap-1 text-[10px] font-black tracking-widest ${item.change >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {item.change >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        {Math.abs(item.change)}%
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
