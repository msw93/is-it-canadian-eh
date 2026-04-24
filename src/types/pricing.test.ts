import { describe, it, expect } from 'vitest';
import { pricingPlans } from './pricing';

describe('pricingPlans', () => {
  it('has exactly free and premium tiers', () => {
    const tiers = pricingPlans.map(p => p.tier).sort();
    expect(tiers).toEqual(['free', 'premium']);
  });

  it('each plan has a title, price, and at least one feature', () => {
    for (const plan of pricingPlans) {
      expect(plan.title).toBeTruthy();
      expect(plan.price).toMatch(/^\$/);
      expect(plan.features.length).toBeGreaterThan(0);
    }
  });

  // Regression test for the XSS fix: feature strings are rendered as text now,
  // so any inline HTML would appear literally to users. Keep them plain.
  it('feature strings contain no HTML tags', () => {
    for (const plan of pricingPlans) {
      for (const feature of plan.features) {
        expect(feature).not.toMatch(/<\/?[a-z][^>]*>/i);
      }
    }
  });

  it('free plan has no Stripe priceId', () => {
    const free = pricingPlans.find(p => p.tier === 'free');
    expect(free?.priceId).toBe('');
  });

  it('premium plan has a non-empty Stripe priceId', () => {
    const premium = pricingPlans.find(p => p.tier === 'premium');
    expect(premium?.priceId).toBeTruthy();
  });
});
