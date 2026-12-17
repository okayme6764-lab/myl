import { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import type { ClaimSession } from '../types/airdrop';

interface NavbarProps {
  claim: ClaimSession | null;
  selectingWallet: boolean;
  onScrollTo: (sectionId: string) => void;
  onPrimaryAction: () => void;
}

const NAV_LINKS = [
  { id: 'airdrop', label: 'Airdrop' },
  { id: 'leaderboard', label: 'Leaderboard' },
  { id: 'referrals', label: 'Referrals' },
  { id: 'analytics', label: 'Analytics' },
];

export function Navbar({
  claim,
  selectingWallet,
  onScrollTo,
  onPrimaryAction,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (id: string) => {
    setMobileOpen(false);
    onScrollTo(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#090B10]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-3 sm:px-6 md:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#airdrop"
          onClick={(e) => {
            e.preventDefault();
            handleLink('airdrop');
          }}
          className="flex items-center gap-2 text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-md"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="2" y="2" width="20" height="20" rx="5" stroke="#10B981" strokeWidth="1.75" />
            <path
              d="M15.5 9.5C14.7 8.4 13.4 7.75 12 7.75C9.65 7.75 7.75 9.65 7.75 12C7.75 14.35 9.65 16.25 12 16.25C13.95 16.25 15.6 14.92 16.08 13.1H12.25"
              stroke="#F8FAFC"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-display">GRAM</span>
        </a>

        {/* Zone 2: Concise Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLink(item.id);
              }}
              className="py-1 text-sm font-medium text-slate-400 transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-3.5 py-2 sm:px-4 text-xs sm:text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {claim ? (
              <span className="font-mono tabular-nums">
                {selectingWallet ? 'Select Wallet' : `Withdraw ${claim.claimedGram.toFixed(0)} GRAM`}
              </span>
            ) : (
              <span>Claim GRAM</span>
            )}
            <ArrowRight className="h-3.5 w-3.5 shrink-0 hidden sm:inline" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-white/10 bg-[#11151E] p-2 text-slate-200 hover:bg-[#161B26] cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/[0.08] bg-[#0D1017] px-4 py-3 flex flex-col gap-1"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLink(item.id);
              }}
              className="w-full rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
