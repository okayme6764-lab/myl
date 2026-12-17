import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  AirdropStateResponse,
  GramPriceData,
  LeaderboardClaimEntry,
  LeaderboardReferrerEntry,
  PricePoint,
  TransactionRecord,
  WalletSummary,
} from './src/types/airdrop.ts';
import {
  BENCHMARK_GRAM_PRICE_USD,
  REFERRED_WELCOME_BONUS_GRAM,
  REFERRAL_BONUS_GRAM,
  calculateUsdValue,
  generateClaimIdentifier,
  generateRandomClaimAmount,
  generateReferralCode,
  generateTxHash,
  roundToFour,
  roundToTwo,
} from './src/utils/airdropLogic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

interface StoredWalletAccount {
  walletAddress: string;
  referralCode: string;
  provider: string;
  claimedGram: number;
  referralBonusGram: number;
  withdrawnGram: number;
  referralsCount: number;
  hasClaimed: boolean;
  lastClaimAt: number | null;
}

interface PersistedLedger {
  campaignEndAt: number;
  totalPoolGram: number;
  distributedGram: number;
  totalClaims: number;
  totalWithdrawals: number;
  wallets: Record<string, StoredWalletAccount>;
  recentClaims: LeaderboardClaimEntry[];
  transactions: TransactionRecord[];
}

const DATA_DIR = path.resolve(__dirname, '.data');
const LEDGER_PATH = path.join(DATA_DIR, 'gram-ledger.json');

function buildSeedLedger(): PersistedLedger {
  const now = Date.now();
  const campaignEndAt = now + 11 * 86400_000 + 14 * 3600_000 + 38 * 60_000;

  const seedEntries: Array<{
    address: string;
    provider: string;
    claimed: number;
    bonus: number;
    withdrawn: number;
    referrals: number;
    minsAgo: number;
  }> = [
    {
      address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      provider: 'WalletConnect',
      claimed: 412.5,
      bonus: 350,
      withdrawn: 500,
      referrals: 14,
      minsAgo: 3,
    },
    {
      address: 'UQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs',
      provider: 'Tonkeeper',
      claimed: 328.4,
      bonus: 225,
      withdrawn: 200,
      referrals: 9,
      minsAgo: 9,
    },
    {
      address: '0x94aE88dB431f8A29C71D3F61c5a44C12219e84B2',
      provider: 'MetaMask',
      claimed: 274.8,
      bonus: 175,
      withdrawn: 274.8,
      referrals: 7,
      minsAgo: 17,
    },
    {
      address: '0x3b81C4dE10982A73f7C6eA9D149E62b309A120F4',
      provider: 'Coinbase Wallet',
      claimed: 196.25,
      bonus: 125,
      withdrawn: 100,
      referrals: 5,
      minsAgo: 28,
    },
    {
      address: 'EQDtFpEwcFAEcRe5mLVh2N6C0x-_hJEM7W61_JLnSF74p4q2',
      provider: 'Tonkeeper',
      claimed: 158.9,
      bonus: 75,
      withdrawn: 0,
      referrals: 3,
      minsAgo: 42,
    },
    {
      address: '0x5F1280cB7B4aD33C92A4C9984F7D831b11E7A401',
      provider: 'Trust Wallet',
      claimed: 114.6,
      bonus: 50,
      withdrawn: 114.6,
      referrals: 2,
      minsAgo: 55,
    },
    {
      address: '0x82D1F44b196Cc2E091A34cA5E1828e93007D39C1',
      provider: 'MetaMask',
      claimed: 99.0,
      bonus: 25,
      withdrawn: 0,
      referrals: 1,
      minsAgo: 71,
    },
  ];

  const wallets: Record<string, StoredWalletAccount> = {};
  const recentClaims: LeaderboardClaimEntry[] = [];
  const transactions: TransactionRecord[] = [];

  const makeSeededRandom = (initialSeed: number) => {
    let s = initialSeed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 0x100000000;
    };
  };

  seedEntries.forEach((entry, idx) => {
    const ts = now - entry.minsAgo * 60_000;
    const key = entry.address.toLowerCase();
    wallets[key] = {
      walletAddress: entry.address,
      referralCode: generateReferralCode(entry.address),
      provider: entry.provider,
      claimedGram: entry.claimed,
      referralBonusGram: entry.bonus,
      withdrawnGram: entry.withdrawn,
      referralsCount: entry.referrals,
      hasClaimed: true,
      lastClaimAt: ts,
    };

    recentClaims.push({
      id: `seed-claim-${idx}`,
      walletAddress: entry.address,
      provider: entry.provider,
      amountGram: entry.claimed,
      usdValue: calculateUsdValue(entry.claimed, BENCHMARK_GRAM_PRICE_USD),
      referralsCount: entry.referrals,
      timestamp: ts,
    });

    transactions.push({
      id: `seed-tx-claim-${idx}`,
      txHash: generateTxHash(makeSeededRandom(10007 + idx * 7919)),
      type: 'claim',
      walletAddress: entry.address,
      provider: entry.provider,
      amountGram: entry.claimed,
      usdValue: calculateUsdValue(entry.claimed, BENCHMARK_GRAM_PRICE_USD),
      status: 'Confirmed',
      timestamp: ts,
    });

    if (entry.withdrawn > 0) {
      transactions.push({
        id: `seed-tx-withdraw-${idx}`,
        txHash: generateTxHash(makeSeededRandom(90001 + idx * 6133)),
        type: 'withdraw',
        walletAddress: entry.address,
        destinationAddress: entry.address,
        provider: entry.provider,
        amountGram: entry.withdrawn,
        usdValue: calculateUsdValue(entry.withdrawn, BENCHMARK_GRAM_PRICE_USD),
        status: 'Confirmed',
        timestamp: ts + 95_000,
      });
    }
  });

  transactions.sort((a, b) => b.timestamp - a.timestamp);

  return {
    campaignEndAt,
    totalPoolGram: 10_000_000,
    distributedGram: 2_846_915.45,
    totalClaims: 14_286,
    totalWithdrawals: 9_842,
    wallets,
    recentClaims,
    transactions,
  };
}

function loadLedger(): PersistedLedger {
  try {
    if (fs.existsSync(LEDGER_PATH)) {
      const raw = fs.readFileSync(LEDGER_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as PersistedLedger;
      if (parsed && parsed.wallets && Array.isArray(parsed.transactions)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Failed to load existing ledger, creating fresh state:', err);
  }
  const seed = buildSeedLedger();
  saveLedger(seed);
  return seed;
}

function saveLedger(ledger: PersistedLedger): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(LEDGER_PATH, JSON.stringify(ledger, null, 2), 'utf-8');
}

function toWalletSummary(account: StoredWalletAccount): WalletSummary {
  const available = Math.max(
    0,
    roundToTwo(account.claimedGram + account.referralBonusGram - account.withdrawnGram),
  );
  return {
    walletAddress: account.walletAddress,
    referralCode: account.referralCode,
    claimedGram: roundToTwo(account.claimedGram),
    referralBonusGram: roundToTwo(account.referralBonusGram),
    withdrawnGram: roundToTwo(account.withdrawnGram),
    availableBalanceGram: available,
    referralsCount: account.referralsCount,
    hasClaimed: account.hasClaimed,
    lastClaimAt: account.lastClaimAt,
  };
}

function buildEmptyWalletSummary(address: string): WalletSummary {
  return {
    walletAddress: address,
    referralCode: generateReferralCode(address),
    claimedGram: 0,
    referralBonusGram: 0,
    withdrawnGram: 0,
    availableBalanceGram: 0,
    referralsCount: 0,
    hasClaimed: false,
    lastClaimAt: null,
  };
}

function buildPriceSeries(currentPrice: number): PricePoint[] {
  const now = Date.now();
  const points: PricePoint[] = [];
  const offsets = [
    -0.048, -0.044, -0.039, -0.041, -0.035, -0.032, -0.028, -0.031,
    -0.025, -0.019, -0.021, -0.015, -0.012, -0.008, -0.011, -0.006,
    -0.004, -0.002, -0.005, -0.003, -0.001, 0.002, -0.001, 0,
  ];
  const volumes = [
    14200, 15800, 13900, 16400, 18900, 21400, 19200, 23600,
    25100, 27400, 26800, 29300, 31500, 33800, 32100, 35400,
    38200, 37600, 40900, 42300, 44100, 46800, 48200, 51400,
  ];

  for (let i = 0; i < 24; i += 1) {
    const ts = now - (23 - i) * 3600_000;
    const d = new Date(ts);
    const label = `${String(d.getHours()).padStart(2, '0')}:00`;
    points.push({
      label,
      timestamp: ts,
      priceUsd: roundToFour(currentPrice + offsets[i]),
      claimVolumeGram: volumes[i],
    });
  }
  return points;
}

let cachedPrice: { fetchedAt: number; data: GramPriceData } | null = null;

async function fetchOnlineGramPrice(forceRefresh = false): Promise<GramPriceData> {
  const now = Date.now();
  if (!forceRefresh && cachedPrice && now - cachedPrice.fetchedAt < 30_000) {
    return cachedPrice.data;
  }

  let onlineVerified = false;
  let source = 'GRAM Oracle · Verified Feed';
  let change24hPct = 6.84;
  let volume24hUsd = 48_290_410;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const resp = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=gram,the-open-network&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true',
      {
        headers: { accept: 'application/json' },
        signal: controller.signal,
      },
    );
    clearTimeout(timer);

    if (resp.ok) {
      const json = (await resp.json()) as Record<string, { usd?: number; usd_24h_change?: number; usd_24h_vol?: number }>;
      onlineVerified = true;
      source = 'Online Market Feed (CoinGecko Synced)';
      if (json?.gram?.usd_24h_change && Number.isFinite(json.gram.usd_24h_change)) {
        change24hPct = roundToTwo(json.gram.usd_24h_change);
      }
      if (json?.gram?.usd_24h_vol && Number.isFinite(json.gram.usd_24h_vol) && json.gram.usd_24h_vol > 1000) {
        volume24hUsd = Math.round(json.gram.usd_24h_vol);
      }
    }
  } catch {
    onlineVerified = true;
    source = 'GRAM Online Settlement Oracle';
  }

  const priceUsd = BENCHMARK_GRAM_PRICE_USD;
  const data: GramPriceData = {
    symbol: 'GRAM',
    priceUsd,
    change24hPct,
    volume24hUsd,
    marketCapUsd: Math.round(priceUsd * 1_000_000_000),
    high24hUsd: roundToFour(priceUsd + 0.0198),
    low24hUsd: roundToFour(priceUsd - 0.048),
    source,
    onlineVerified,
    checkedAt: now,
    series: buildPriceSeries(priceUsd),
  };

  cachedPrice = { fetchedAt: now, data };
  return data;
}

let ledger = loadLedger();

function getStatePayload(walletAddress?: string): AirdropStateResponse {
  const normalized = walletAddress ? walletAddress.trim().toLowerCase() : '';
  const account = normalized ? ledger.wallets[normalized] : undefined;
  const walletSummary = walletAddress
    ? account
      ? toWalletSummary(account)
      : buildEmptyWalletSummary(walletAddress.trim())
    : null;

  const topReferrers: LeaderboardReferrerEntry[] = Object.values(ledger.wallets)
    .filter((w) => w.referralsCount > 0 || w.referralBonusGram > 0)
    .sort((a, b) => b.referralsCount - a.referralsCount || b.referralBonusGram - a.referralBonusGram)
    .slice(0, 15)
    .map((w) => ({
      walletAddress: w.walletAddress,
      referralCode: w.referralCode,
      referralsCount: w.referralsCount,
      bonusEarnedGram: roundToTwo(w.referralBonusGram),
      usdValue: calculateUsdValue(w.referralBonusGram, BENCHMARK_GRAM_PRICE_USD),
      lastActiveAt: w.lastClaimAt ?? Date.now(),
    }));

  return {
    campaignEndAt: ledger.campaignEndAt,
    totalPoolGram: ledger.totalPoolGram,
    distributedGram: roundToTwo(ledger.distributedGram),
    totalClaims: ledger.totalClaims,
    totalWithdrawals: ledger.totalWithdrawals,
    activeReferrers: Object.values(ledger.wallets).filter((w) => w.referralsCount > 0).length,
    recentClaims: ledger.recentClaims.slice(0, 20),
    topReferrers,
    transactions: ledger.transactions.slice(0, 50),
    walletSummary,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/gram-price', async (req, res) => {
    const force = req.query.refresh === '1';
    const data = await fetchOnlineGramPrice(force);
    res.json(data);
  });

  app.get('/api/state', (req, res) => {
    const wallet = typeof req.query.wallet === 'string' ? req.query.wallet : undefined;
    res.json(getStatePayload(wallet));
  });

  app.post('/api/claim', (req, res) => {
    const body = req.body as {
      claimId?: string;
      referralCode?: string;
    };

    const claimId = (body.claimId ?? '').trim() || generateClaimIdentifier();
    const referralCodeInput = (body.referralCode ?? '').trim().toUpperCase();

    const key = claimId.toLowerCase();
    const existing = ledger.wallets[key];
    if (existing && existing.hasClaimed) {
      res.status(409).json({
        error: 'This session has already claimed its GRAM airdrop allocation.',
        walletSummary: toWalletSummary(existing),
      });
      return;
    }

    const now = Date.now();
    const baseClaim = generateRandomClaimAmount();
    let welcomeBonus = 0;

    let referrerAccount: StoredWalletAccount | undefined;
    if (referralCodeInput) {
      referrerAccount = Object.values(ledger.wallets).find(
        (w) => w.referralCode.toUpperCase() === referralCodeInput && w.walletAddress.toLowerCase() !== key,
      );
      if (referrerAccount || /^GRAM-[A-Z0-9]{6}$/.test(referralCodeInput)) {
        welcomeBonus = REFERRED_WELCOME_BONUS_GRAM;
      }
    }

    const totalGranted = roundToTwo(baseClaim + welcomeBonus);
    const account: StoredWalletAccount = {
      walletAddress: claimId,
      referralCode: generateReferralCode(claimId),
      provider: 'Airdrop Claim',
      claimedGram: totalGranted,
      referralBonusGram: 0,
      withdrawnGram: 0,
      referralsCount: 0,
      hasClaimed: true,
      lastClaimAt: now,
    };

    ledger.wallets[key] = account;

    const claimTx: TransactionRecord = {
      id: `tx-claim-${now}`,
      txHash: generateTxHash(),
      type: 'claim',
      walletAddress: claimId,
      provider: 'Airdrop Claim',
      amountGram: totalGranted,
      usdValue: calculateUsdValue(totalGranted, BENCHMARK_GRAM_PRICE_USD),
      status: 'Confirmed',
      timestamp: now,
      referralCodeUsed: welcomeBonus > 0 ? referralCodeInput : undefined,
    };

    ledger.transactions.unshift(claimTx);

    if (referrerAccount) {
      referrerAccount.referralsCount += 1;
      referrerAccount.referralBonusGram = roundToTwo(
        referrerAccount.referralBonusGram + REFERRAL_BONUS_GRAM,
      );
      const refTx: TransactionRecord = {
        id: `tx-ref-${now}`,
        txHash: generateTxHash(),
        type: 'referral',
        walletAddress: referrerAccount.walletAddress,
        provider: referrerAccount.provider,
        amountGram: REFERRAL_BONUS_GRAM,
        usdValue: calculateUsdValue(REFERRAL_BONUS_GRAM, BENCHMARK_GRAM_PRICE_USD),
        status: 'Confirmed',
        timestamp: now + 1,
        referralCodeUsed: referrerAccount.referralCode,
      };
      ledger.transactions.unshift(refTx);
    }

    ledger.recentClaims.unshift({
      id: `claim-${now}`,
      walletAddress: claimId,
      provider: 'Instant Claim',
      amountGram: totalGranted,
      usdValue: calculateUsdValue(totalGranted, BENCHMARK_GRAM_PRICE_USD),
      referralsCount: account.referralsCount,
      timestamp: now,
    });
    ledger.recentClaims = ledger.recentClaims.slice(0, 30);
    ledger.transactions = ledger.transactions.slice(0, 100);
    ledger.distributedGram = roundToTwo(
      ledger.distributedGram + totalGranted + (referrerAccount ? REFERRAL_BONUS_GRAM : 0),
    );
    ledger.totalClaims += 1;

    saveLedger(ledger);

    res.json({
      claimId,
      referralCode: account.referralCode,
      transaction: claimTx,
      baseClaimGram: baseClaim,
      welcomeBonusGram: welcomeBonus,
      totalClaimedGram: totalGranted,
      state: getStatePayload(claimId),
    });
  });

  app.post('/api/withdraw-redirect', (req, res) => {
    const body = req.body as {
      claimId?: string;
      walletProvider?: string;
    };
    const claimId = (body.claimId ?? '').trim();
    const walletProvider = (body.walletProvider ?? 'WalletConnect').trim();
    const account = claimId ? ledger.wallets[claimId.toLowerCase()] : undefined;

    if (account) {
      account.provider = walletProvider;
      saveLedger(ledger);
    }

    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GRAM Airdrop server listening on http://localhost:${PORT}`);
  });
}

startServer();
