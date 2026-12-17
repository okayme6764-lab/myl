import { useCallback, useEffect, useState } from 'react';
import { AirdropView } from './components/AirdropView';
import { AnalyticsView } from './components/AnalyticsView';
import { LeaderboardView } from './components/LeaderboardView';
import { Navbar } from './components/Navbar';
import { ReferralsView } from './components/ReferralsView';
import { WalletSelectView } from './components/WalletSelectView';
import type { AirdropStateResponse, ClaimSession, GramPriceData } from './types/airdrop';
import { BENCHMARK_GRAM_PRICE_USD } from './utils/airdropLogic';
import {
  claimInClientFallback,
  fetchClientFallbackPrice,
  getClientFallbackState,
} from './utils/clientFallbackLedger';

const CLAIM_STORAGE_KEY = 'gram_airdrop_claim_session_v2';

function isJsonResponse(resp: Response): boolean {
  const contentType = resp.headers.get('content-type') ?? '';
  return contentType.includes('application/json');
}

function readStoredClaim(): ClaimSession | null {
  try {
    const raw = localStorage.getItem(CLAIM_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ClaimSession;
    if (parsed && typeof parsed.claimId === 'string' && parsed.claimedGram >= 99) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function getInitialReferralFromUrl(): string {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  return (params.get('ref') ?? '').trim().toUpperCase();
}

export default function App() {
  const [claim, setClaim] = useState<ClaimSession | null>(readStoredClaim);
  const [selectingWallet, setSelectingWallet] = useState(false);

  const [state, setState] = useState<AirdropStateResponse | null>(null);
  const [priceData, setPriceData] = useState<GramPriceData | null>(null);
  const [refreshingPrice, setRefreshingPrice] = useState(false);

  const [referralCodeInput, setReferralCodeInput] = useState(getInitialReferralFromUrl);
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState('');

  const fetchPrice = useCallback(async (force = false) => {
    setRefreshingPrice(true);
    try {
      const resp = await fetch(`/api/gram-price${force ? '?refresh=1' : ''}`);
      if (resp.ok && isJsonResponse(resp)) {
        const data = (await resp.json()) as GramPriceData;
        setPriceData(data);
        return;
      }
    } catch {
      // Fall through to client-side fallback when /api/* is unavailable (e.g., Netlify static host)
    }

    try {
      const fallbackData = await fetchClientFallbackPrice();
      setPriceData(fallbackData);
    } finally {
      setRefreshingPrice(false);
    }
  }, []);

  const fetchState = useCallback(async (claimId?: string) => {
    try {
      const qs = claimId ? `?wallet=${encodeURIComponent(claimId)}` : '';
      const resp = await fetch(`/api/state${qs}`);
      if (resp.ok && isJsonResponse(resp)) {
        const data = (await resp.json()) as AirdropStateResponse;
        setState(data);
        return;
      }
    } catch {
      // Fall through to client-side ledger fallback when /api/* is unavailable
    }
    setState(getClientFallbackState(claimId));
  }, []);

  useEffect(() => {
    void fetchPrice(false);
    void fetchState(claim?.claimId);
  }, [fetchPrice, fetchState, claim?.claimId]);

  useEffect(() => {
    const id = window.setInterval(() => {
      void fetchPrice(false);
    }, 30_000);
    return () => window.clearInterval(id);
  }, [fetchPrice]);

  const handleScrollTo = (sectionId: string) => {
    setSelectingWallet(false);
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 30);
  };

  const handleClaim = async () => {
    setClaiming(true);
    setClaimError('');
    try {
      interface ClaimPayload {
        error?: string;
        claimId?: string;
        referralCode?: string;
        welcomeBonusGram?: number;
        totalClaimedGram?: number;
        state?: AirdropStateResponse;
      }

      let json: ClaimPayload | null = null;
      let handledByApi = false;

      try {
        const resp = await fetch('/api/claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            claimId: claim?.claimId,
            referralCode: referralCodeInput,
          }),
        });
        if (isJsonResponse(resp)) {
          handledByApi = true;
          const parsed = (await resp.json()) as ClaimPayload;
          if (!resp.ok || !parsed.claimId || typeof parsed.totalClaimedGram !== 'number') {
            setClaimError(parsed.error ?? 'Unable to complete claim.');
            return;
          }
          json = parsed;
        }
      } catch {
        handledByApi = false;
      }

      if (!handledByApi || !json) {
        const local = claimInClientFallback({
          claimId: claim?.claimId,
          referralCode: referralCodeInput,
        });
        if (!local.ok || !local.claimId || typeof local.totalClaimedGram !== 'number') {
          setClaimError(local.error ?? 'Unable to complete claim.');
          return;
        }
        json = local;
      }

      const resolvedClaimId = json.claimId;
      const resolvedClaimedGram = json.totalClaimedGram;
      if (!resolvedClaimId || typeof resolvedClaimedGram !== 'number') {
        setClaimError('Unable to complete claim.');
        return;
      }

      const livePrice = priceData?.priceUsd ?? BENCHMARK_GRAM_PRICE_USD;
      const newClaim: ClaimSession = {
        claimId: resolvedClaimId,
        referralCode: json.referralCode ?? 'GRAM-000000',
        claimedGram: resolvedClaimedGram,
        welcomeBonusGram: json.welcomeBonusGram ?? 0,
        usdValue: Math.round(resolvedClaimedGram * livePrice * 100) / 100,
        claimedAt: Date.now(),
      };
      setClaim(newClaim);
      try {
        localStorage.setItem(CLAIM_STORAGE_KEY, JSON.stringify(newClaim));
      } catch {
        // Ignore storage failures
      }
      if (json.state) {
        setState(json.state);
      }
    } catch {
      setClaimError('Network error while claiming tokens. Please try again.');
    } finally {
      setClaiming(false);
    }
  };

  const handleStartWithdraw = () => {
    if (!claim) {
      handleScrollTo('airdrop');
      return;
    }
    setSelectingWallet(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrimaryNavbarAction = () => {
    if (claim) {
      handleStartWithdraw();
    } else {
      handleScrollTo('airdrop');
    }
  };

  const livePrice = priceData?.priceUsd ?? BENCHMARK_GRAM_PRICE_USD;

  return (
    <div className="min-h-screen flex flex-col bg-[#090B10] text-slate-100">
      <Navbar
        claim={claim}
        selectingWallet={selectingWallet}
        onScrollTo={handleScrollTo}
        onPrimaryAction={handlePrimaryNavbarAction}
      />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {selectingWallet && claim ? (
          <WalletSelectView
            claim={claim}
            priceUsd={livePrice}
            onBack={() => setSelectingWallet(false)}
          />
        ) : (
          <div className="space-y-16">
            <AirdropView
              claim={claim}
              state={state}
              priceData={priceData}
              referralCodeInput={referralCodeInput}
              onReferralCodeChange={setReferralCodeInput}
              onClaim={handleClaim}
              claiming={claiming}
              claimError={claimError}
              onStartWithdraw={handleStartWithdraw}
              onRefreshPrice={() => fetchPrice(true)}
              refreshingPrice={refreshingPrice}
            />

            <LeaderboardView
              recentClaims={state?.recentClaims ?? []}
              topReferrers={state?.topReferrers ?? []}
              loading={state === null}
            />

            <ReferralsView
              claim={claim}
              walletSummary={state?.walletSummary ?? null}
              priceUsd={livePrice}
              onClaimFirst={() => handleScrollTo('airdrop')}
              onStartWithdraw={handleStartWithdraw}
            />

            <AnalyticsView
              priceData={priceData}
              transactions={state?.transactions ?? []}
              onRefreshPrice={() => fetchPrice(true)}
              refreshingPrice={refreshingPrice}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-white/[0.08] bg-[#090B10]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold text-white">GRAM</span>
            <span aria-hidden="true">·</span>
            <span>GRAM Airdrop Distribution Portal</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleScrollTo('airdrop')}
              className="hover:text-white cursor-pointer"
            >
              Airdrop
            </button>
            <button
              type="button"
              onClick={() => handleScrollTo('leaderboard')}
              className="hover:text-white cursor-pointer"
            >
              Leaderboard
            </button>
            <button
              type="button"
              onClick={() => handleScrollTo('referrals')}
              className="hover:text-white cursor-pointer"
            >
              Referrals
            </button>
            <button
              type="button"
              onClick={() => handleScrollTo('analytics')}
              className="hover:text-white cursor-pointer"
            >
              Analytics
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
