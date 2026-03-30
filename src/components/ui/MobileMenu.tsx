'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Search, BarChart3, Rocket, History, Plus, User, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { CustomConnectButton } from './ConnectButton';

export const MobileMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const menuItems = [
    { label: 'EXPLORE', href: '/explore', icon: Search, desc: 'Browse digital assets' },
    { label: 'STATS', href: '/stats', icon: BarChart3, desc: 'Protocol metrics' },
    { label: 'DROPS', href: '/drops', icon: Rocket, desc: 'Upcoming releases' },
    { label: 'ACTIVITY', href: '/activity', icon: History, desc: 'Network transactions' },
  ];

  const handleClose = () => setIsOpen(false);

  if (!mounted) return null;

  return (
    <div className="md:hidden">
      {/* Hamburger Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        whileTap={{ scale: 0.95 }}
        className="p-2.5 text-zinc-600 hover:bg-zinc-100 rounded-xl transition-colors"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-zinc-900/60 backdrop-blur-sm z-[60]"
              onClick={handleClose}
            />

            {/* Slide-over menu */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-full max-w-sm bg-white z-[70] shadow-2xl"
            >
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-zinc-200 bg-zinc-50/50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-zinc-900 flex items-center justify-center">
                      <span className="text-white font-mono font-black text-sm">K</span>
                    </div>
                    <span className="font-mono font-black text-sm tracking-tight text-zinc-900 uppercase">KODA_v1.0</span>
                  </div>
                  <motion.button
                    onClick={handleClose}
                    whileTap={{ scale: 0.95 }}
                    className="p-2.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200 rounded-xl transition-all"
                  >
                    <X className="w-5 h-5" />
                  </motion.button>
                </div>

                {/* Navigation */}
                <div className="flex-1 overflow-y-auto py-4 px-3">
                  <nav className="space-y-1">
                    {menuItems.map((item, index) => (
                      <motion.div
                        key={item.label}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 + 0.1 }}
                      >
                        <Link
                          href={item.href}
                          onClick={handleClose}
                          className="flex items-center gap-4 px-4 py-4 text-zinc-700 hover:text-zinc-900 hover:bg-zinc-50 rounded-xl transition-all group"
                        >
                          <div className="w-10 h-10 bg-zinc-100 rounded-lg flex items-center justify-center group-hover:bg-zinc-200 transition-colors">
                            <item.icon className="w-5 h-5 text-zinc-500 group-hover:text-zinc-900 transition-colors" />
                          </div>
                          <div className="flex-1">
                            <span className="block text-xs font-mono font-bold uppercase tracking-wider">{item.label}</span>
                            <span className="block text-[10px] text-zinc-400 font-mono mt-0.5">{item.desc}</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-zinc-300 group-hover:text-zinc-500 transition-colors" />
                        </Link>
                      </motion.div>
                    ))}
                  </nav>

                  {/* Actions */}
                  <div className="mt-6 pt-6 border-t border-zinc-200 space-y-3">
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <Link
                        href="/create"
                        onClick={handleClose}
                        className="flex items-center justify-center gap-2 w-full bg-zinc-900 text-white py-3.5 rounded-xl font-mono font-bold text-xs shadow-lg hover:bg-zinc-800 transition-all active:scale-[0.98] uppercase tracking-wider"
                      >
                        <Plus className="w-4 h-4" />
                        MINT_ASSET
                      </Link>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.35 }}
                      className="flex justify-center"
                    >
                      <CustomConnectButton />
                    </motion.div>
                  </div>
                </div>

                {/* Profile Section */}
                <div className="p-4 border-t border-zinc-200 bg-zinc-50">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <Link
                      href="/profile"
                      onClick={handleClose}
                      className="flex items-center gap-3 p-3 bg-white rounded-xl border border-zinc-200 hover:border-zinc-400 hover:shadow-sm transition-all group"
                    >
                      <div className="w-11 h-11 rounded-full bg-zinc-100 flex items-center justify-center group-hover:bg-zinc-200 transition-colors">
                        <User className="w-5 h-5 text-zinc-500" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-mono font-bold text-zinc-900 uppercase tracking-wider">NODE_PROFILE</p>
                        <p className="text-[10px] text-zinc-400 font-mono uppercase tracking-widest">VIEW_DIGITAL_ASSETS</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-300 group-hover:text-zinc-500" />
                    </Link>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
