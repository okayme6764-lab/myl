import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BENCHMARK_GRAM_PRICE_USD,
  MIN_CLAIM_AMOUNT,
  MAX_CLAIM_AMOUNT,
  buildGramRedirectUrl,
  calculateUsdValue,
  formatCountdown,
  formatShortAddress,
  generateClaimIdentifier,
  generateRandomClaimAmount,
  generateReferralCode,
} from './airdropLogic.ts';

test('generateRandomClaimAmount always yields at least 99 GRAM and at most MAX_CLAIM_AMOUNT', () => {
  assert.equal(generateRandomClaimAmount(() => 0), MIN_CLAIM_AMOUNT);
  assert.equal(generateRandomClaimAmount(() => -0.5), MIN_CLAIM_AMOUNT);
  assert.equal(generateRandomClaimAmount(() => 1), MAX_CLAIM_AMOUNT);
  for (let i = 0; i < 50; i += 1) {
    const val = generateRandomClaimAmount();
    assert.ok(val >= 99, `Expected >= 99, got ${val}`);
    assert.ok(val <= MAX_CLAIM_AMOUNT, `Expected <= ${MAX_CLAIM_AMOUNT}, got ${val}`);
  }
});

test('calculateUsdValue computes accurate USD conversion at $0.7516 benchmark', () => {
  assert.equal(BENCHMARK_GRAM_PRICE_USD, 0.7516);
  assert.equal(calculateUsdValue(100, 0.7516), 75.16);
  assert.equal(calculateUsdValue(99, 0.7516), 74.41);
  assert.equal(calculateUsdValue(0, 0.7516), 0);
  assert.equal(calculateUsdValue(-10, 0.7516), 0);
});

test('formatCountdown splits future timestamp into days/hours/minutes/seconds', () => {
  const now = 1_000_000;
  const target = now + (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000;
  assert.deepEqual(formatCountdown(target, now), {
    days: 2,
    hours: 3,
    minutes: 4,
    seconds: 5,
    expired: false,
  });
  assert.deepEqual(formatCountdown(now - 5000, now), {
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    expired: true,
  });
});

test('claim identifier, short formatting, referral codes, and gram.html redirect URL work', () => {
  const id = generateClaimIdentifier();
  assert.match(id, /^0x[a-f0-9]{40}$/);
  assert.equal(formatShortAddress(id).includes('...'), true);
  assert.ok(generateReferralCode(id).startsWith('GRAM-'));

  const url = buildGramRedirectUrl({
    walletId: 'metamask',
    walletName: 'MetaMask',
    amountGram: 167.28,
    claimId: id,
  });
  assert.ok(url.startsWith('/gram.html?'));
  assert.ok(url.includes('wallet=metamask'));
  assert.ok(url.includes('amount=167.28'));
});

test('client fallback ledger grants >= 99 GRAM claims and persists leaderboard state', async () => {
  const { claimInClientFallback, getClientFallbackState } = await import('./clientFallbackLedger.ts');
  const initial = getClientFallbackState();
  assert.ok(initial.recentClaims.length >= 5);

  const uniqueClaimId = generateClaimIdentifier();
  const result = claimInClientFallback({ claimId: uniqueClaimId });
  assert.equal(result.ok, true);
  assert.ok((result.totalClaimedGram ?? 0) >= 99);
  assert.equal(result.state?.recentClaims[0]?.walletAddress, uniqueClaimId);
});
