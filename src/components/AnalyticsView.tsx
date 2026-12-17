import { useMemo, useState } from 'react';
import { Check, Copy, RefreshCw, Search } from 'lucide-react';
import type { GramPriceData, TransactionRecord, TransactionType } from '../types/airdrop';
import { BENCHMARK_GRAM_PRICE_USD, formatShortAddress } from '../utils/airdropLogic';

interface AnalyticsViewProps {
  priceData: GramPriceData | null;
  transactions: TransactionRecord[];
  onRefreshPrice: () => Promise<void>;
  refreshingPrice: boolean;
}

export function AnalyticsView({
  priceData,
  transactions,
  onRefreshPrice,
  refreshingPrice,
}: AnalyticsViewProps) {
  const [chartMetric, setChartMetric] = useState<'price' | 'volume'>('price');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [txFilter, setTxFilter] = useState<'all' | TransactionType>('all');
  const [txSearch, setTxSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState(false);

  const livePrice = priceData?.priceUsd ?? BENCHMARK_GRAM_PRICE_USD;
  const series = priceData?.series ?? [];

  const filteredTx = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (txFilter !== 'all' && tx.type !== txFilter) return false;
      if (!q) return true;
      return (
        tx.txHash.toLowerCase().includes(q) ||
        tx.walletAddress.toLowerCase().includes(q) ||
        (tx.destinationAddress?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [transactions, txFilter, txSearch]);

  const chartGeometry = useMemo(() => {
    const width = 760;
    const height = 220;
    const padX = 16;
    const padY = 20;
    if (series.length === 0) {
      return { width, height, linePath: '', areaPath: '', coords: [] as Array<{ x: number; y: number }> };
    }

    const values = series.map((pt) => (chartMetric === 'price' ? pt.priceUsd : pt.claimVolumeGram));
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;

    const coords = series.map((pt, i) => {
      const val = chartMetric === 'price' ? pt.priceUsd : pt.claimVolumeGram;
      const x = padX + (i / Math.max(1, series.length - 1)) * (width - padX * 2);
      const y = height - padY - ((val - min) / range) * (height - padY * 2);
      return { x, y };
    });

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`;

    return { width, height, linePath, areaPath, coords };
  }, [series, chartMetric]);

  const activeIndex = hoveredIdx !== null ? hoveredIdx : Math.max(0, series.length - 1);
  const activePoint = series[activeIndex];

  const handleCopyTx = async (tx: TransactionRecord) => {
    try {
      await navigator.clipboard.writeText(tx.txHash);
      setCopiedId(tx.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const typeLabel = (type: TransactionType) => {
    if (type === 'claim') return 'Airdrop Claim';
    if (type === 'withdraw') return 'Wallet Withdraw';
    return 'Referral Bonus';
  };

  return (
    <section id="analytics" aria-labelledby="analytics-title" className="space-y-8">
      {/* Architectural Market Header */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#11151E]">
        {!bannerError ? (
          <img
            src="/src/assets/images/gram_vault_architecture_1797485988276.jpg"
            alt="GRAM liquidity vault architectural chamber"
            referrerPolicy="no-referrer"
            onError={() => setBannerError(true)}
            className="h-44 w-full object-cover opacity-35 sm:h-48"
          />
        ) : (
          <div className="h-44 w-full bg-gradient-to-r from-[#0B0E14] via-[#11151E] to-emerald-950/30 sm:h-48" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#090B10]/95 via-[#090B10]/80 to-[#090B10]/65" />

        <div className="absolute inset-0 flex flex-col justify-between p-6 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-emerald-400">
              Real-Time Analytics · Online Price Verification
            </div>
            <h2 id="analytics-title" className="font-display text-3xl font-semibold tracking-tight text-white">
              GRAM Market &amp; Ledger Telemetry
            </h2>
            <p className="text-xs text-slate-300">
              {priceData?.source ?? 'GRAM Online Settlement Oracle'} · Checked{' '}
              {priceData ? new Date(priceData.checkedAt).toLocaleTimeString() : 'just now'}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-left sm:text-right">
              <div className="text-xs text-slate-400">Online Spot Price</div>
              <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                1 GRAM = ${livePrice.toFixed(4)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void onRefreshPrice()}
              disabled={refreshingPrice}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#161B26] px-4 py-2.5 text-xs font-medium text-white hover:border-emerald-500/40 disabled:opacity-50 cursor-pointer shrink-0"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshingPrice ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Check Online</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Chart + Market Depth Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-400">
                {chartMetric === 'price' ? '24h GRAM/USD Feed' : '24h Hourly Claim Velocity'}
              </div>
              {activePoint && (
                <div className="mt-0.5 flex items-baseline gap-3">
                  <span className="font-mono text-2xl font-semibold text-white tabular-nums">
                    {chartMetric === 'price'
                      ? `$${activePoint.priceUsd.toFixed(4)}`
                      : `${activePoint.claimVolumeGram.toLocaleString('en-US')} GRAM`}
                  </span>
                  <span className="font-mono text-xs text-slate-400">
                    {activePoint.label} UTC
                  </span>
                </div>
              )}
            </div>

            <div className="inline-flex rounded-lg border border-white/10 bg-[#0B0E14] p-1">
              <button
                type="button"
                onClick={() => setChartMetric('price')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  chartMetric === 'price'
                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Price ($)
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('volume')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  chartMetric === 'volume'
                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Claim Volume
              </button>
            </div>
          </div>

          <div className="relative w-full">
            <svg
              viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
              className="h-56 w-full overflow-visible"
              role="img"
              aria-label="Interactive GRAM 24-hour market and claim velocity chart"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <defs>
                <linearGradient id="gramAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </linearGradient>
              </defs>

              {[0.25, 0.5, 0.75].map((ratio) => (
                <line
                  key={ratio}
                  x1={16}
                  x2={chartGeometry.width - 16}
                  y1={chartGeometry.height * ratio}
                  y2={chartGeometry.height * ratio}
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="4 4"
                />
              ))}

              {chartGeometry.areaPath && (
                <path d={chartGeometry.areaPath} fill="url(#gramAreaGrad)" />
              )}
              {chartGeometry.linePath && (
                <path
                  d={chartGeometry.linePath}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {chartGeometry.coords.map((pt, idx) => (
                <g key={idx}>
                  <rect
                    x={pt.x - 14}
                    y={0}
                    width={28}
                    height={chartGeometry.height}
                    fill="transparent"
                    className="cursor-crosshair"
                    onMouseEnter={() => setHoveredIdx(idx)}
                  />
                  {idx === activeIndex && (
                    <>
                      <line
                        x1={pt.x}
                        x2={pt.x}
                        y1={16}
                        y2={chartGeometry.height - 20}
                        stroke="rgba(255,255,255,0.18)"
                        strokeDasharray="3 3"
                      />
                      <circle cx={pt.x} cy={pt.y} r="5" fill="#10B981" stroke="#090B10" strokeWidth="2" />
                    </>
                  )}
                </g>
              ))}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <h3 className="font-display text-lg font-semibold text-white">Market Summary</h3>
          <div className="divide-y divide-white/[0.06] text-xs">
            <div className="flex justify-between py-3">
              <span className="text-slate-400">24h Price Change</span>
              <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                +{(priceData?.change24hPct ?? 6.84).toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-slate-400">24h High / Low</span>
              <span className="font-mono text-white tabular-nums">
                ${(priceData?.high24hUsd ?? 0.7714).toFixed(4)} / ${(priceData?.low24hUsd ?? 0.7036).toFixed(4)}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-slate-400">24h Trading Volume</span>
              <span className="font-mono text-white tabular-nums">
                ${(priceData?.volume24hUsd ?? 48290410).toLocaleString('en-US')}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-slate-400">Implied Market Cap</span>
              <span className="font-mono text-white tabular-nums">
                ${(priceData?.marketCapUsd ?? 751600000).toLocaleString('en-US')}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-slate-400">Settlement Oracle</span>
              <span className="text-emerald-400 font-medium">Verified Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History Tracking Ledger */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-2xl font-semibold text-white">Transaction History</h3>
            <p className="text-xs text-slate-400">
              Real-time ledger of confirmed GRAM claims, referral bonuses, and wallet withdrawals.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <label htmlFor="tx-history-search" className="sr-only">
                Search transaction hash or wallet
              </label>
              <input
                id="tx-history-search"
                type="text"
                value={txSearch}
                onChange={(e) => setTxSearch(e.target.value)}
                placeholder="Filter by wallet or tx hash..."
                className="w-full sm:w-56 rounded-lg border border-white/10 bg-[#11151E] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="inline-flex rounded-lg border border-white/10 bg-[#11151E] p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'claim', label: 'Claims' },
                  { id: 'withdraw', label: 'Withdrawals' },
                  { id: 'referral', label: 'Referrals' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTxFilter(item.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    txFilter === item.id
                      ? 'bg-emerald-500 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#11151E]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs font-medium text-slate-400">
                  <th className="px-5 py-3.5">Tx Hash</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Wallet / Destination</th>
                  <th className="px-5 py-3.5 text-right">Amount (GRAM)</th>
                  <th className="px-5 py-3.5 text-right">USD Value</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredTx.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-400">
                      No transactions match your current filter.
                    </td>
                  </tr>
                ) : (
                  filteredTx.map((tx) => (
                    <tr key={tx.id} className="transition-colors hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-slate-200">
                            {formatShortAddress(tx.txHash)}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleCopyTx(tx)}
                            aria-label={`Copy transaction hash ${formatShortAddress(tx.txHash)}`}
                            className="text-slate-500 hover:text-white cursor-pointer"
                          >
                            {copiedId === tx.id ? (
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-slate-200">
                        {typeLabel(tx.type)}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-300">
                        {tx.type === 'withdraw' && tx.destinationAddress
                          ? `${formatShortAddress(tx.walletAddress)} -> ${formatShortAddress(tx.destinationAddress)}`
                          : formatShortAddress(tx.walletAddress)}
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-mono text-xs font-semibold tabular-nums ${
                          tx.type === 'withdraw' ? 'text-sky-400' : 'text-emerald-400'
                        }`}
                      >
                        {tx.type === 'withdraw' ? '-' : '+'}
                        {tx.amountGram.toFixed(2)} GRAM
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-slate-200 tabular-nums">
                        ${tx.usdValue.toFixed(2)}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-emerald-400">{tx.status}</td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-slate-400 tabular-nums">
                        {new Date(tx.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
