export const MIN_CLAIM_AMOUNT = 99;
export const MAX_CLAIM_AMOUNT = 499;
export const REFERRAL_BONUS_GRAM = 25;
export const REFERRED_WELCOME_BONUS_GRAM = 15;
export const BENCHMARK_GRAM_PRICE_USD = 0.7516;

export function roundToTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

export function roundToFour(value: number): number {
  return Math.round(value * 10000) / 10000;
}

export function generateRandomClaimAmount(randomFn: () => number = Math.random): number {
  const raw = randomFn();
  const clamped = Math.min(1, Math.max(0, Number.isFinite(raw) ? raw : 0));
  const span = MAX_CLAIM_AMOUNT - MIN_CLAIM_AMOUNT;
  const amount = MIN_CLAIM_AMOUNT + clamped * span;
  const rounded = roundToTwo(amount);
  return rounded < MIN_CLAIM_AMOUNT ? MIN_CLAIM_AMOUNT : rounded;
}

export function calculateUsdValue(gramAmount: number, priceUsd: number = BENCHMARK_GRAM_PRICE_USD): number {
  if (!Number.isFinite(gramAmount) || gramAmount <= 0) return 0;
  if (!Number.isFinite(priceUsd) || priceUsd <= 0) return 0;
  return roundToTwo(gramAmount * priceUsd);
}

export function formatCountdown(
  targetTimestampMs: number,
  nowMs: number = Date.now(),
): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
} {
  const diff = Math.max(0, targetTimestampMs - nowMs);
  if (diff === 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, expired: false };
}

export function formatShortAddress(address: string): string {
  const trimmed = address.trim();
  if (trimmed.length <= 12) return trimmed;
  return `${trimmed.slice(0, 6)}...${trimmed.slice(-4)}`;
}

export function generateReferralCode(seedId: string): string {
  const clean = seedId.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  if (clean.length < 6) {
    return 'GRAM-000000';
  }
  const suffix = clean.slice(-6);
  return `GRAM-${suffix}`;
}

export function generateTxHash(randomFn: () => number = Math.random): string {
  const chars = '0123456789abcdef';
  let out = '0x';
  for (let i = 0; i < 64; i += 1) {
    const idx = Math.floor(randomFn() * chars.length) % chars.length;
    out += chars[idx];
  }
  return out;
}

export function generateClaimIdentifier(randomFn: () => number = Math.random): string {
  const hex = '0123456789abcdef';
  let out = '0x';
  for (let i = 0; i < 40; i += 1) {
    out += hex[Math.floor(randomFn() * hex.length) % hex.length];
  }
  return out;
}

export function buildGramRedirectUrl(params: {
  walletId: string;
  walletName: string;
  amountGram: number;
  priceUsd?: number;
  claimId?: string;
}): string {
  const search = new URLSearchParams({
    wallet: params.walletId,
    name: params.walletName,
    amount: params.amountGram.toFixed(2),
    price: (params.priceUsd ?? BENCHMARK_GRAM_PRICE_USD).toFixed(4),
  });
  if (params.claimId) {
    search.set('claim', params.claimId);
  }
  return `/gram.html?${search.toString()}`;
}
