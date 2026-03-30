import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/Web3Provider";
import Link from "next/link";
import { User, ArrowRight, Menu } from "lucide-react";
import { CustomConnectButton } from "@/components/ui/ConnectButton";
import { MobileMenu } from "@/components/ui/MobileMenu";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Koda | Premium NFT Marketplace",
  description: "Mint, browse, and trade unique digital assets on Koda, the leading NFT marketplace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>
          <div className="flex flex-col min-h-screen bg-white">
            <header className="sticky top-0 z-[100] w-full bg-white/95 backdrop-blur-sm border-b border-zinc-200">
              <div className="container flex h-16 items-center justify-between px-4 sm:px-6 mx-auto gap-2 sm:gap-8">
                <div className="flex items-center gap-3 sm:gap-10 flex-1 min-w-0">
                  <Link className="flex items-center space-x-2 group shrink-0" href="/">
                    <div className="w-8 h-8 bg-zinc-900 flex items-center justify-center">
                      <span className="text-white font-mono font-black text-lg">K</span>
                    </div>
                    <span className="hidden sm:inline-block font-mono font-black text-lg tracking-tight text-zinc-900 uppercase">KODA_v1.0</span>
                  </Link>
                </div>

                <nav className="flex items-center gap-1 sm:gap-6 shrink-0">
                  <div className="hidden md:flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest">
                    <Link className="px-4 py-2 text-zinc-500 hover:text-zinc-950 transition-colors" href="/explore">EXPLORE</Link>
                    <Link className="px-4 py-2 text-zinc-500 hover:text-zinc-950 transition-colors" href="/stats">STATS</Link>
                    <Link className="px-4 py-2 text-zinc-500 hover:text-zinc-950 transition-colors" href="/drops">DROPS</Link>
                  </div>
                  
                  <div className="h-6 w-px bg-zinc-200 hidden md:block mx-2" />
                  
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Link href="/create" className="hidden sm:flex btn-create py-2 px-4 sm:px-6">
                      MINT
                    </Link>
                    <div className="flex items-center">
                      <CustomConnectButton />
                    </div>
                    <MobileMenu />
                  </div>
                </nav>
              </div>
            </header>
            <main className="flex-1">
              {children}
            </main>
            <footer className="bg-zinc-50 border-t border-zinc-200 py-16">
              <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 font-mono">
                <div className="space-y-6">
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">NEWSLETTER_AUTH</h3>
                  <div className="flex gap-2 bg-white p-1 border border-zinc-200">
                    <input type="email" placeholder="EMAIL_ADDRESS" className="bg-transparent px-4 py-2 outline-none flex-1 text-[10px] uppercase tracking-wider" suppressHydrationWarning />
                    <button className="bg-zinc-900 text-white p-2" suppressHydrationWarning>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400 mb-6">MARKET_EXPLORER</h3>
                  <ul className="space-y-4 text-[10px] uppercase tracking-widest text-zinc-500">
                    <li><Link href="/explore" className="hover:text-zinc-950 transition-colors">EXPLORE_ALL</Link></li>
                    <li><Link href="/help" className="hover:text-zinc-950 transition-colors">DOCUMENTATION</Link></li>
                    <li><Link href="/partners" className="hover:text-zinc-950 transition-colors">PARTNERSHIPS</Link></li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400 mb-6">PROTOCOL_COMMUNITY</h3>
                  <ul className="space-y-4 text-[10px] uppercase tracking-widest text-zinc-500">
                    <li><Link href="/community" className="hover:text-zinc-950 transition-colors">GOVERNANCE</Link></li>
                    <li><Link href="/blog" className="hover:text-zinc-950 transition-colors">CHANGELOG</Link></li>
                    <li><Link href="/suggestions" className="hover:text-zinc-950 transition-colors">FEEDBACK_LOOP</Link></li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400 mb-6">REALIZATION_ENGINE</h3>
                  <p className="text-[10px] uppercase leading-loose tracking-widest text-zinc-400">
                    Koda: Precision infrastructure for high-fidelity digital asset ownership.
                  </p>
                </div>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
