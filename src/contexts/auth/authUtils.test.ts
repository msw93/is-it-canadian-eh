import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { Session } from '@supabase/supabase-js';

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  from: vi.fn(),
}));

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { rpc: mocks.rpc, from: mocks.from },
}));

vi.mock('@/services/subscription', () => ({
  fetchSubscriptionData: vi.fn(),
  updateUserWithSubscription: vi.fn((user, data) => ({
    ...user,
    tier: data.tier,
    searchesRemaining: data.searches_remaining,
    lastResetDate: data.last_reset_date,
  })),
}));

vi.mock('@/components/ui/use-toast', () => ({
  toast: vi.fn(),
}));

import {
  fetchIsAdmin,
  createUserFromSession,
  refreshUserSubscriptionData,
  handleAuthError,
} from './authUtils';
import { fetchSubscriptionData } from '@/services/subscription';
import { toast } from '@/components/ui/use-toast';

let errSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  mocks.rpc.mockReset();
  mocks.from.mockReset();
  vi.mocked(fetchSubscriptionData).mockReset();
  vi.mocked(toast).mockReset();
  // logger.error writes to console.error; mute during tests that intentionally
  // trigger the error paths so the test output stays clean.
  errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  errSpy.mockRestore();
});

describe('fetchIsAdmin', () => {
  it('returns true when the has_role RPC returns true', async () => {
    mocks.rpc.mockResolvedValueOnce({ data: true, error: null });
    expect(await fetchIsAdmin('u-1')).toBe(true);
    expect(mocks.rpc).toHaveBeenCalledWith('has_role', {
      _user_id: 'u-1',
      _role: 'admin',
    });
  });

  it('returns false when RPC returns false', async () => {
    mocks.rpc.mockResolvedValueOnce({ data: false, error: null });
    expect(await fetchIsAdmin('u-1')).toBe(false);
  });

  it('fails closed when RPC returns an error (never grants admin on failure)', async () => {
    mocks.rpc.mockResolvedValueOnce({ data: null, error: { message: 'fn missing' } });
    expect(await fetchIsAdmin('u-1')).toBe(false);
  });

  it('fails closed when RPC throws', async () => {
    mocks.rpc.mockRejectedValueOnce(new Error('network'));
    expect(await fetchIsAdmin('u-1')).toBe(false);
  });

  it('returns false for non-boolean truthy values (strict equality to true)', async () => {
    mocks.rpc.mockResolvedValueOnce({ data: 1 as unknown as boolean, error: null });
    expect(await fetchIsAdmin('u-1')).toBe(false);
  });
});

describe('createUserFromSession', () => {
  const session = {
    user: { id: 'u-1', email: 'alice@example.com' },
  } as unknown as Session;

  it('returns null when session is null', async () => {
    expect(await createUserFromSession(null)).toBeNull();
  });

  it('merges subscription data into the user', async () => {
    vi.mocked(fetchSubscriptionData).mockResolvedValueOnce({
      tier: 'premium',
      searches_remaining: 500,
      last_reset_date: '2026-04-01',
    } as never);

    const user = await createUserFromSession(session);
    expect(user).toMatchObject({
      id: 'u-1',
      email: 'alice@example.com',
      name: 'alice',
      tier: 'premium',
      searchesRemaining: 500,
    });
  });

  it('falls back to free tier when subscription fetch throws', async () => {
    vi.mocked(fetchSubscriptionData).mockRejectedValueOnce(new Error('down'));
    const user = await createUserFromSession(session);
    expect(user).toMatchObject({ tier: 'free', searchesRemaining: 10 });
  });

  it('derives name from email local-part', async () => {
    vi.mocked(fetchSubscriptionData).mockResolvedValueOnce(null);
    const user = await createUserFromSession(session);
    expect(user?.name).toBe('alice');
  });
});

describe('refreshUserSubscriptionData', () => {
  it('returns the user unchanged when no user is passed', async () => {
    expect(await refreshUserSubscriptionData(null)).toBeNull();
  });

  it('returns original user when fetchSubscriptionData throws', async () => {
    vi.mocked(fetchSubscriptionData).mockRejectedValueOnce(new Error('x'));
    const user = { id: 'u-1', email: 'a@b', name: 'a', tier: 'free' as const, searchesRemaining: 10 };
    expect(await refreshUserSubscriptionData(user)).toBe(user);
  });
});

describe('handleAuthError', () => {
  it('toasts an error message from an Error instance', () => {
    handleAuthError(new Error('bad creds'), 'Login');
    expect(toast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Login failed',
        description: 'bad creds',
        variant: 'destructive',
      })
    );
  });

  it('toasts a generic message when the error is not an Error instance', () => {
    handleAuthError('weird', 'Signup');
    expect(toast).toHaveBeenCalledWith(
      expect.objectContaining({
        description: expect.stringContaining('signup'),
      })
    );
  });
});
