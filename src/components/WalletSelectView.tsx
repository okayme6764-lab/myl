import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, CheckCircle2, Search, ShieldCheck } from 'lucide-react';
import type { ClaimSession, WalletProviderId } from '../types/airdrop';
import { BENCHMARK_GRAM_PRICE_USD, calculateUsdValue } from '../utils/airdropLogic';
import { recordWithdrawProviderFallback } from '../utils/clientFallbackLedger';
import { WalletLogo } from './WalletLogos';

interface WalletOption {
  id: WalletProviderId;
  name: string;
  network: string;
}

const WALLET_OPTIONS: WalletOption[] = [
  { id: 'walletconnect', name: 'WalletConnect', network: 'Multi-Chain' },
  { id: 'pinetwork', name: 'Pi Network', network: 'Pi Mainnet' },
  { id: 'metamask', name: 'MetaMask', network: 'Ethereum / EVM' },
  { id: 'trust', name: 'Trust Wallet', network: 'Multi-Chain' },
  { id: 'tonkeeper', name: 'Tonkeeper', network: 'TON Network' },
  { id: 'coinbase', name: 'Coinbase Wallet', network: 'Ethereum / Base' },
  { id: 'phantom', name: 'Phantom', network: 'Solana / EVM' },
  { id: 'binance', name: 'Binance Wallet', network: 'BNB / EVM' },
  { id: 'okx', name: 'OKX Wallet', network: 'Multi-Chain' },
  { id: 'rainbow', name: 'Rainbow', network: 'Ethereum / L2' },
  { id: 'ledger', name: 'Ledger Live', network: 'Hardware' },
  { id: 'exodus', name: 'Exodus', network: 'Multi-Chain' },
  { id: 'safepal', name: 'SafePal', network: 'Multi-Chain' },
];

interface WalletSelectViewProps {
  claim: ClaimSession;
  priceUsd: number;
  onBack: () => void;
}

export function WalletSelectView({ claim, priceUsd, onBack }: WalletSelectViewProps) {
  const [query, setQuery] = useState('');
  const [selectingId, setSelectingId] = useState<WalletProviderId | null>(null);
  const [selectedWallet, setSelectedWallet] = useState<WalletOption | null>(null);

  const livePrice = priceUsd || BENCHMARK_GRAM_PRICE_USD;
  const usdValue = calculateUsdValue(claim.claimedGram, livePrice);

  const filteredWallets = WALLET_OPTIONS.filter((w) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return w.name.toLowerCase().includes(q) || w.network.toLowerCase().includes(q);
  });

  const handleSelectWallet = async (wallet: WalletOption) => {
    setSelectingId(wallet.id);
    recordWithdrawProviderFallback(claim.claimId, wallet.name);
    try {
      await fetch('/api/withdraw-redirect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claimId: claim.claimId,
          walletProvider: wallet.name,
        }),
      });
    } catch {
      // Keep selection active even if the backend ping is unavailable (e.g., static deploy)
    } finally {
      setSelectingId(null);
      setSelectedWallet(wallet);
    }
  };

  if (selectedWallet) {
    return (
      <section aria-labelledby="selected-wallet-title" className="mx-auto max-w-2xl space-y-6">
        <button
          type="button"
          onClick={() => setSelectedWallet(null)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Choose another wallet</span>
        </button>

        <div className="rounded-2xl border border-white/10 bg-[#11151E] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-4 border-b border-white/[0.08] pb-5">
            <WalletLogo id={selectedWallet.id} className="h-12 w-12 shrink-0 rounded-xl" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Withdrawal Wallet Selected</span>
              </div>
              <h2 id="selected-wallet-title" className="font-display text-2xl font-semibold text-white truncate">
                {selectedWallet.name}
              </h2>
              <div className="text-xs text-slate-400">{selectedWallet.network}</div>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-3">
              <span className="text-slate-400">Claimed Allocation</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {claim.claimedGram.toFixed(2)} GRAM
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-3">
              <span className="text-slate-400">Estimated Value</span>
              <span className="font-mono font-medium text-slate-200 tabular-nums">
                ≈ ${usdValue.toFixed(2)} USD (@ ${livePrice.toFixed(4)})
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">Network Fee</span>
              <span className="font-mono font-medium text-emerald-400">0.00 GRAM</span>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-400">
            Your withdrawal destination preference ({selectedWallet.name}) is saved for this claim session. Connect via your wallet&apos;s official app or SDK to complete payouts—never share recovery phrases or private keys.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => setSelectedWallet(null)}
              className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 cursor-pointer"
            >
              Change Wallet
            </button>
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg border border-white/10 bg-[#090B10] px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/5 cursor-pointer"
            >
              Back to Airdrop
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="select-wallet-title" className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Airdrop</span>
          </button>
          <h2 id="select-wallet-title" className="font-display text-3xl font-semibold tracking-tight text-white">
            Select Wallet to Withdraw
          </h2>
          <p className="text-sm text-slate-400">
            Choose the crypto wallet where you want to receive your claimed GRAM tokens.
          </p>
        </div>

        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-3 text-left sm:text-right shrink-0">
          <div className="text-[11px] font-medium text-emerald-300">Ready to Withdraw</div>
          <div className="font-mono text-xl font-semibold text-white tabular-nums">
            {claim.claimedGram.toFixed(2)} GRAM
          </div>
          <div className="font-mono text-xs text-slate-300 tabular-nums">
            ≈ ${usdValue.toFixed(2)} USD (@ ${livePrice.toFixed(4)})
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <label htmlFor="wallet-filter-input" className="sr-only">
            Filter crypto wallets
          </label>
          <input
            id="wallet-filter-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search wallet app..."
            className="w-full rounded-xl border border-white/10 bg-[#11151E] py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>Select your wallet app to continue to withdrawal</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredWallets.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-white/10 bg-[#11151E] p-8 text-center text-sm text-slate-400">
            No wallets matched "{query}".
          </div>
        ) : (
          filteredWallets.map((wallet) => {
            const isBusy = selectingId === wallet.id;
            return (
              <button
                key={wallet.id}
                type="button"
                onClick={() => void handleSelectWallet(wallet)}
                disabled={selectingId !== null}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#11151E] p-4 text-left transition-colors hover:border-emerald-500/50 hover:bg-[#161B26] disabled:opacity-60 cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <WalletLogo id={wallet.id} className="h-11 w-11 shrink-0 rounded-xl" />
                  <div className="min-w-0">
                    <div className="font-display text-sm font-semibold text-white truncate">
                      {wallet.name}
                    </div>
                    <div className="text-xs text-slate-400 truncate">
                      {isBusy ? 'Selecting...' : wallet.network}
                    </div>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-400"
                  aria-hidden="true"
                />
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}
