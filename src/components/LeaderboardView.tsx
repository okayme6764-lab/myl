import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { LeaderboardClaimEntry, LeaderboardReferrerEntry } from '../types/airdrop';
import { formatShortAddress } from '../utils/airdropLogic';

interface LeaderboardViewProps {
  recentClaims: LeaderboardClaimEntry[];
  topReferrers: LeaderboardReferrerEntry[];
  loading?: boolean;
}

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(1, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export function LeaderboardView({ recentClaims, topReferrers, loading = false }: LeaderboardViewProps) {
  const [tab, setTab] = useState<'claims' | 'referrers'>('claims');
  const [query, setQuery] = useState('');

  const filteredClaims = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return recentClaims;
    return recentClaims.filter(
      (item) =>
        item.walletAddress.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q),
    );
  }, [recentClaims, query]);

  const filteredReferrers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return topReferrers;
    return topReferrers.filter(
      (item) =>
        item.walletAddress.toLowerCase().includes(q) ||
        item.referralCode.toLowerCase().includes(q),
    );
  }, [topReferrers, query]);

  return (
    <section id="leaderboard" aria-labelledby="leaderboard-title" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-xs font-medium text-emerald-400">Live Network Ranking</div>
          <h2 id="leaderboard-title" className="font-display text-3xl font-semibold tracking-tight text-white">
            Claims &amp; Referrals Leaderboard
          </h2>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="leaderboard-search" className="sr-only">
              Search leaderboard by wallet address
            </label>
            <input
              id="leaderboard-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search wallet or code..."
              className="w-full sm:w-56 rounded-lg border border-white/10 bg-[#11151E] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div
            role="tablist"
            aria-label="Leaderboard view"
            className="inline-flex rounded-lg border border-white/10 bg-[#11151E] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'claims'}
              onClick={() => setTab('claims')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'claims'
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Recent Claims
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'referrers'}
              onClick={() => setTab('referrers')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'referrers'
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Top Referrers
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#11151E]">
        <div className="overflow-x-auto">
          {tab === 'claims' ? (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs font-medium text-slate-400">
                  <th className="px-5 py-3.5">#</th>
                  <th className="px-5 py-3.5">Wallet Address</th>
                  <th className="px-5 py-3.5">Wallet Provider</th>
                  <th className="px-5 py-3.5 text-right">Claimed (GRAM)</th>
                  <th className="px-5 py-3.5 text-right">USD Value</th>
                  <th className="px-5 py-3.5 text-right">Referrals</th>
                  <th className="px-5 py-3.5 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {loading && recentClaims.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-400">
                      Loading recent claims...
                    </td>
                  </tr>
                ) : filteredClaims.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-400">
                      No matching claims found for your search filter.
                    </td>
                  </tr>
                ) : (
                  filteredClaims.map((entry, idx) => (
                    <tr key={entry.id} className="transition-colors hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-400 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs font-medium text-white">
                        {formatShortAddress(entry.walletAddress)}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-300">{entry.provider}</td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-emerald-400 tabular-nums">
                        +{entry.amountGram.toFixed(2)} GRAM
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-slate-200 tabular-nums">
                        ${entry.usdValue.toFixed(2)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-slate-300 tabular-nums">
                        {entry.referralsCount}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-slate-400 tabular-nums">
                        {formatRelativeTime(entry.timestamp)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs font-medium text-slate-400">
                  <th className="px-5 py-3.5">#</th>
                  <th className="px-5 py-3.5">Referrer Wallet</th>
                  <th className="px-5 py-3.5">Referral Code</th>
                  <th className="px-5 py-3.5 text-right">Invited Claims</th>
                  <th className="px-5 py-3.5 text-right">Bonus Earned</th>
                  <th className="px-5 py-3.5 text-right">USD Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredReferrers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                      No matching referrers found.
                    </td>
                  </tr>
                ) : (
                  filteredReferrers.map((entry, idx) => (
                    <tr key={entry.walletAddress} className="transition-colors hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-400 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs font-medium text-white">
                        {formatShortAddress(entry.walletAddress)}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-emerald-400">
                        {entry.referralCode}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-white tabular-nums">
                        {entry.referralsCount}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-emerald-400 tabular-nums">
                        +{entry.bonusEarnedGram.toFixed(2)} GRAM
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-slate-200 tabular-nums">
                        ${entry.usdValue.toFixed(2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
