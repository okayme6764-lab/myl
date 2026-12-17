import { useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
import type { ClaimSession, WalletSummary } from '../types/airdrop';
import {
  BENCHMARK_GRAM_PRICE_USD,
  REFERRED_WELCOME_BONUS_GRAM,
  REFERRAL_BONUS_GRAM,
  calculateUsdValue,
} from '../utils/airdropLogic';

interface ReferralsViewProps {
  claim: ClaimSession | null;
  walletSummary: WalletSummary | null;
  priceUsd: number;
  onClaimFirst: () => void;
  onStartWithdraw: () => void;
}

export function ReferralsView({
  claim,
  walletSummary,
  priceUsd,
  onClaimFirst,
  onStartWithdraw,
}: ReferralsViewProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const livePrice = priceUsd || BENCHMARK_GRAM_PRICE_USD;
  const referralCode = claim?.referralCode ?? '';
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://gram-airdrop.app';
  const shareUrl = claim ? `${origin}/?ref=${referralCode}` : '';

  const copyText = async (value: string, kind: 'link' | 'code') => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      if (kind === 'link') {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 1800);
      } else {
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 1800);
      }
    } catch {
      // Ignore clipboard failures
    }
  };

  const referralsCount = walletSummary?.referralsCount ?? 0;
  const bonusEarned = walletSummary?.referralBonusGram ?? 0;

  return (
    <section id="referrals" aria-labelledby="referrals-title" className="space-y-6">
      <div>
        <div className="text-xs font-medium text-emerald-400">Partner &amp; Referral Program</div>
        <h2 id="referrals-title" className="font-display text-3xl font-semibold tracking-tight text-white">
          Earn Extra GRAM Bonuses
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Share your referral link. You earn +{REFERRAL_BONUS_GRAM}.00 GRAM for every participant
          that claims with your code, and your friends receive +{REFERRED_WELCOME_BONUS_GRAM}.00
          GRAM extra on top of their minimum 99.00 GRAM allocation.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#11151E] p-6 space-y-6">
          {claim ? (
            <>
              <div className="grid grid-cols-1 gap-4 border-b border-white/[0.08] pb-5 sm:grid-cols-3">
                <div>
                  <div className="text-xs text-slate-400">Successful Referrals</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                    {referralsCount}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Bonus Earned</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-emerald-400 tabular-nums">
                    +{bonusEarned.toFixed(2)} GRAM
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Bonus USD Value</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                    ${calculateUsdValue(bonusEarned, livePrice).toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="my-referral-code" className="text-xs font-medium text-slate-300">
                    Your Referral Code
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="my-referral-code"
                      type="text"
                      readOnly
                      value={referralCode}
                      className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0B0E14] px-4 py-2.5 font-mono text-sm font-semibold text-emerald-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void copyText(referralCode, 'code')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#161B26] px-4 py-2.5 text-xs font-medium text-white hover:border-white/25 cursor-pointer shrink-0"
                    >
                      {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="my-referral-link" className="text-xs font-medium text-slate-300">
                    Shareable Invite URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="my-referral-link"
                      type="text"
                      readOnly
                      value={shareUrl}
                      className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0B0E14] px-4 py-2.5 font-mono text-xs text-slate-200 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void copyText(shareUrl, 'link')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer shrink-0"
                    >
                      {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedLink ? 'Link Copied' : 'Copy Invite Link'}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
                <span className="text-xs text-slate-300">
                  Withdraw your claimed tokens and earned referral bonuses anytime.
                </span>
                <button
                  type="button"
                  onClick={onStartWithdraw}
                  className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer whitespace-nowrap"
                >
                  Withdraw Tokens
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-start justify-between gap-4 py-4">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-semibold text-white">
                  Unlock Your Personal Referral Link
                </h3>
                <p className="text-sm text-slate-400">
                  Claim your GRAM airdrop first to generate your unique referral code and start
                  earning +25.00 GRAM per referral.
                </p>
              </div>
              <button
                type="button"
                onClick={onClaimFirst}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Claim GRAM First</span>
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <h3 className="font-display text-lg font-semibold text-white">
            Referral Reward Structure
          </h3>
          <div className="divide-y divide-white/[0.08] text-sm">
            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-white">Per Qualified Claim</div>
                <div className="text-xs text-slate-400">Credited instantly on invitee claim</div>
              </div>
              <div className="font-mono text-sm font-semibold text-emerald-400 tabular-nums">
                +25.00 GRAM
              </div>
            </div>
            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-white">Invitee Welcome Boost</div>
                <div className="text-xs text-slate-400">Added above random 99+ GRAM drop</div>
              </div>
              <div className="font-mono text-sm font-semibold text-white tabular-nums">
                +15.00 GRAM
              </div>
            </div>
            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-white">USD Value Per Referral</div>
                <div className="text-xs text-slate-400">At ${livePrice.toFixed(4)} / GRAM</div>
              </div>
              <div className="font-mono text-sm font-semibold text-slate-200 tabular-nums">
                ${calculateUsdValue(REFERRAL_BONUS_GRAM, livePrice).toFixed(2)} USD
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
