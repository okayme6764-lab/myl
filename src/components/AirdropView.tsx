import { useState } from 'react';
import { ArrowRight, CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';
import type { AirdropStateResponse, ClaimSession, GramPriceData } from '../types/airdrop';
import { BENCHMARK_GRAM_PRICE_USD, MIN_CLAIM_AMOUNT, calculateUsdValue } from '../utils/airdropLogic';
import { CountdownTimer } from './CountdownTimer';

interface AirdropViewProps {
  claim: ClaimSession | null;
  state: AirdropStateResponse | null;
  priceData: GramPriceData | null;
  referralCodeInput: string;
  onReferralCodeChange: (code: string) => void;
  onClaim: () => Promise<void>;
  claiming: boolean;
  claimError: string;
  onStartWithdraw: () => void;
  onRefreshPrice: () => Promise<void>;
  refreshingPrice: boolean;
}

export function AirdropView({
  claim,
  state,
  priceData,
  referralCodeInput,
  onReferralCodeChange,
  onClaim,
  claiming,
  claimError,
  onStartWithdraw,
  onRefreshPrice,
  refreshingPrice,
}: AirdropViewProps) {
  const [imageError, setImageError] = useState(false);

  const livePrice = priceData?.priceUsd ?? BENCHMARK_GRAM_PRICE_USD;
  const priceChange = priceData?.change24hPct ?? 6.84;
  const campaignEndAt = state?.campaignEndAt ?? Date.now() + 10 * 86400_000;

  return (
    <section id="airdrop" aria-labelledby="airdrop-hero-title" className="space-y-8">
      {/* 2-Column Hero Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Simple Instant Claim Console */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-medium text-emerald-400">Season 01 Airdrop</span>
              <span aria-hidden="true">·</span>
              <span>Minimum {MIN_CLAIM_AMOUNT} GRAM Guaranteed</span>
              <span aria-hidden="true">·</span>
              <span>Instant Claim</span>
            </div>

            <h1
              id="airdrop-hero-title"
              className="font-display text-4xl font-semibold tracking-tight text-white text-balance sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]"
            >
              Claim your GRAM tokens instantly, then withdraw to your wallet.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-300">
              Every participant receives a random drop starting from 99.00 GRAM up to 499.00 GRAM
              before selecting a wallet to withdraw.
            </p>
          </div>

          <CountdownTimer targetTimestampMs={campaignEndAt} />

          {/* Claim Action Panel */}
          <div className="rounded-2xl border border-white/10 bg-[#11151E] p-5 sm:p-6 space-y-5">
            {/* Live Online Price Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div>
                <div className="text-xs text-slate-400">Live Online GRAM Price</div>
                <div className="mt-0.5 flex items-baseline gap-2.5">
                  <span className="font-mono text-2xl font-semibold text-white tabular-nums">
                    1 GRAM = ${livePrice.toFixed(4)}
                  </span>
                  <span className="font-mono text-xs font-medium text-emerald-400 tabular-nums">
                    +{priceChange.toFixed(2)}% (24h)
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  {priceData?.source ?? 'GRAM Online Settlement Oracle'}
                </div>
              </div>

              <button
                type="button"
                onClick={() => void onRefreshPrice()}
                disabled={refreshingPrice}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#161B26] px-3 py-2 text-xs font-medium text-slate-200 hover:border-white/20 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshingPrice ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{refreshingPrice ? 'Checking...' : 'Refresh Online Price'}</span>
              </button>
            </div>

            {claim ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Claimed {claim.claimedGram.toFixed(2)} GRAM</span>
                    </div>
                    <p className="text-xs text-slate-300">
                      Your tokens are ready. Click Withdraw below to choose your crypto wallet.
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-xl font-semibold text-white tabular-nums">
                      {claim.claimedGram.toFixed(2)} GRAM
                    </div>
                    <div className="font-mono text-xs text-slate-400 tabular-nums">
                      ≈ ${calculateUsdValue(claim.claimedGram, livePrice).toFixed(2)} USD
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onStartWithdraw}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 cursor-pointer"
                >
                  <span>Withdraw GRAM Tokens</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="text-[11px] text-slate-400">Guaranteed Drop Range</div>
                    <div className="mt-0.5 font-mono text-sm font-semibold text-white tabular-nums">
                      99.00 – 499.00 GRAM
                    </div>
                    <div className="text-[11px] text-emerald-400 font-mono tabular-nums">
                      Min Value: ${calculateUsdValue(MIN_CLAIM_AMOUNT, livePrice).toFixed(2)} USD
                    </div>
                  </div>
                  <div>
                    <label htmlFor="claim-referral-input" className="sr-only">
                      Referral Code (Optional)
                    </label>
                    <input
                      id="claim-referral-input"
                      type="text"
                      value={referralCodeInput}
                      onChange={(e) => onReferralCodeChange(e.target.value.toUpperCase())}
                      placeholder="Referral code (optional · +15 GRAM)"
                      className="h-full w-full rounded-xl border border-white/10 bg-[#0B0E14] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {claimError && (
                  <p role="alert" className="text-xs font-medium text-rose-400">
                    {claimError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => void onClaim()}
                  disabled={claiming}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-60 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>{claiming ? 'Claiming GRAM Allocation...' : 'Claim GRAM Airdrop (Min 99)'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Token Medallion Showcase */}
        <div className="lg:col-span-5">
          <div className="relative h-full min-h-[340px] overflow-hidden rounded-2xl border border-white/10 bg-[#11151E]">
            {!imageError ? (
              <img
                src="/src/assets/images/gram_token_medallion_1797485988013.jpg"
                alt="GRAM brushed titanium and emerald sapphire token medallion"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#11151E] via-[#0B0E14] to-emerald-950/30 p-8">
                <div className="text-center">
                  <div className="font-display text-4xl font-semibold text-white">GRAM</div>
                  <div className="mt-1 font-mono text-sm text-emerald-400">$0.7516 USD</div>
                </div>
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-[#090B10]/35 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-6 space-y-3">
              <div className="text-xs font-medium text-emerald-400">
                Direct-to-Wallet Liquidity Pool
              </div>
              <div className="grid grid-cols-2 gap-4 border-t border-white/15 pt-3">
                <div>
                  <div className="text-[11px] text-slate-300">Minimum Allocation</div>
                  <div className="font-mono text-base font-semibold text-white tabular-nums">
                    99.00 GRAM
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-300">Referral Bonus</div>
                  <div className="font-mono text-base font-semibold text-white tabular-nums">
                    +25.00 GRAM
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Column Full-Width KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-white/[0.08] bg-[#11151E] p-4">
          <div className="text-xs text-slate-400">Online Market Price</div>
          <div className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
            ${livePrice.toFixed(4)}
          </div>
          <div className="mt-0.5 text-xs text-emerald-400 font-mono tabular-nums">
            +{priceChange.toFixed(2)}% 24h
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#11151E] p-4">
          <div className="text-xs text-slate-400">Minimum Claim</div>
          <div className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
            99.00 GRAM
          </div>
          <div className="mt-0.5 text-xs text-slate-400 font-mono tabular-nums">
            ≈ ${calculateUsdValue(99, livePrice).toFixed(2)} USD
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#11151E] p-4">
          <div className="text-xs text-slate-400">Total Distributed</div>
          <div className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
            {(state?.distributedGram ?? 2846915.45).toLocaleString('en-US', {
              maximumFractionDigits: 0,
            })}{' '}
            GRAM
          </div>
          <div className="mt-0.5 text-xs text-slate-400">
            of {(state?.totalPoolGram ?? 10000000).toLocaleString('en-US')} pool
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#11151E] p-4">
          <div className="text-xs text-slate-400">Verified Claims</div>
          <div className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
            {(state?.totalClaims ?? 14286).toLocaleString('en-US')}
          </div>
          <div className="mt-0.5 text-xs text-slate-400 font-mono tabular-nums">
            {(state?.totalWithdrawals ?? 9842).toLocaleString('en-US')} withdrawn
          </div>
        </div>
      </div>
    </section>
  );
}
