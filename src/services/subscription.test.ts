import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createQueryMock } from '@/test/mocks/supabase';
import type { User } from '@/types/auth';

// Hoisted so vi.mock factory can see it.
const mocks = vi.hoisted(() => ({
  from: vi.fn(),
}));

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: mocks.from },
}));

import {
  fetchSubscriptionData,
  ensureSubscriptionExists,
  updateUserWithSubscription,
} from './subscription';

beforeEach(() => {
  mocks.from.mockReset();
});

describe('updateUserWithSubscription', () => {
  const baseUser: User = {
    id: 'u-1',
    email: 'a@b.com',
    name: 'a',
    tier: 'free',
    searchesRemaining: 10,
  };

  it('returns the original user when subscriptionData is falsy', () => {
    expect(updateUserWithSubscription(baseUser, null)).toBe(baseUser);
    expect(updateUserWithSubscription(baseUser, undefined)).toBe(baseUser);
  });

  it('merges tier, searches_remaining, and last_reset_date', () => {
    const result = updateUserWithSubscription(baseUser, {
      tier: 'premium',
      searches_remaining: 999,
      last_reset_date: '2026-04-01',
    });
    expect(result).toEqual({
      ...baseUser,
      tier: 'premium',
      searchesRemaining: 999,
      lastResetDate: '2026-04-01',
    });
  });

  it('does not mutate the input user', () => {
    const snapshot = { ...baseUser };
    updateUserWithSubscription(baseUser, { tier: 'premium', searches_remaining: 500 });
    expect(baseUser).toEqual(snapshot);
  });
});

describe('fetchSubscriptionData', () => {
  it('returns row on success', async () => {
    const row = { user_id: 'u-1', tier: 'premium', searches_remaining: 50 };
    mocks.from.mockReturnValueOnce(createQueryMock({ data: row, error: null }));

    const result = await fetchSubscriptionData('u-1');
    expect(result).toEqual(row);
    expect(mocks.from).toHaveBeenCalledWith('user_subscriptions');
  });

  it('returns null when supabase returns an error', async () => {
    mocks.from.mockReturnValueOnce(
      createQueryMock({ data: null, error: { message: 'boom' } })
    );
    expect(await fetchSubscriptionData('u-1')).toBeNull();
  });

  it('returns null when query throws', async () => {
    mocks.from.mockImplementationOnce(() => {
      throw new Error('network');
    });
    expect(await fetchSubscriptionData('u-1')).toBeNull();
  });
});

describe('ensureSubscriptionExists', () => {
  it('inserts a default free-tier row when none exists', async () => {
    const insertChain = createQueryMock({ data: null, error: null });
    // First call: SELECT returns empty; second call: INSERT.
    mocks.from
      .mockReturnValueOnce(createQueryMock({ data: [], error: null }))
      .mockReturnValueOnce(insertChain);

    await ensureSubscriptionExists('u-1');

    expect(insertChain.insert).toHaveBeenCalledWith({
      user_id: 'u-1',
      tier: 'free',
      searches_remaining: 10,
    });
  });

  it('does not insert when a subscription already exists', async () => {
    const insertChain = createQueryMock({ data: null, error: null });
    mocks.from
      .mockReturnValueOnce(createQueryMock({ data: [{ id: 'sub-1' }], error: null }))
      .mockReturnValueOnce(insertChain);

    await ensureSubscriptionExists('u-1');

    expect(insertChain.insert).not.toHaveBeenCalled();
  });

  it('swallows errors from the existence check', async () => {
    mocks.from.mockReturnValueOnce(
      createQueryMock({ data: null, error: { message: 'rls' } })
    );
    await expect(ensureSubscriptionExists('u-1')).resolves.toBeUndefined();
  });
});
