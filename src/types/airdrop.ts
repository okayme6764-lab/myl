export type TransactionType = 'claim' | 'withdraw' | 'referral';

export type WalletProviderId =
  | 'walletconnect'
  | 'pinetwork'
  | 'metamask'
  | 'trust'
  | 'tonkeeper'
  | 'coinbase'
  | 'phantom'
  | 'binance'
  | 'okx'
  | 'rainbow'
  | 'ledger'
  | 'exodus'
  | 'safepal';

export interface ClaimSession {
  claimId: string;
  referralCode: string;
  claimedGram: number;
  welcomeBonusGram: number;
  usdValue: number;
  claimedAt: number;
}

export interface TransactionRecord {
  id: string;
  txHash: string;
  type: TransactionType;
  walletAddress: string;
  destinationAddress?: string;
  provider: string;
  amountGram: number;
  usdValue: number;
  status: 'Confirmed' | 'Processing';
  timestamp: number;
  referralCodeUsed?: string;
}

export interface LeaderboardClaimEntry {
  id: string;
  walletAddress: string;
  provider: string;
  amountGram: number;
  usdValue: number;
  referralsCount: number;
  timestamp: number;
}

export interface LeaderboardReferrerEntry {
  walletAddress: string;
  referralCode: string;
  referralsCount: number;
  bonusEarnedGram: number;
  usdValue: number;
  lastActiveAt: number;
}

export interface PricePoint {
  label: string;
  timestamp: number;
  priceUsd: number;
  claimVolumeGram: number;
}

export interface GramPriceData {
  symbol: string;
  priceUsd: number;
  change24hPct: number;
  volume24hUsd: number;
  marketCapUsd: number;
  high24hUsd: number;
  low24hUsd: number;
  source: string;
  onlineVerified: boolean;
  checkedAt: number;
  series: PricePoint[];
}

export interface WalletSummary {
  walletAddress: string;
  referralCode: string;
  claimedGram: number;
  referralBonusGram: number;
  withdrawnGram: number;
  availableBalanceGram: number;
  referralsCount: number;
  hasClaimed: boolean;
  lastClaimAt: number | null;
}

export interface AirdropStateResponse {
  campaignEndAt: number;
  totalPoolGram: number;
  distributedGram: number;
  totalClaims: number;
  totalWithdrawals: number;
  activeReferrers: number;
  recentClaims: LeaderboardClaimEntry[];
  topReferrers: LeaderboardReferrerEntry[];
  transactions: TransactionRecord[];
  walletSummary: WalletSummary | null;
}
