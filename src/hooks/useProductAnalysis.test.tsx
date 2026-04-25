import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  useAuth: vi.fn(),
  analyzeProduct: vi.fn(),
  setupSubscription: vi.fn(),
  storeSearchHistory: vi.fn(),
  toast: vi.fn(),
  refreshSubscriptionData: vi.fn(),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return { ...actual, useNavigate: () => mocks.navigate };
});

vi.mock('@/hooks/useAuth', () => ({ useAuth: mocks.useAuth }));
vi.mock('@/services/openai', () => ({ analyzeProduct: mocks.analyzeProduct }));
vi.mock('@/services/userSubscription', () => ({ setupSubscription: mocks.setupSubscription }));
vi.mock('@/services/searchHistory', () => ({ storeSearchHistory: mocks.storeSearchHistory }));
vi.mock('@/components/ui/use-toast', () => ({ toast: mocks.toast }));

import { useProductAnalysis } from './useProductAnalysis';

const wrapper = ({ children }: { children: ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
);

const baseUser = {
  id: 'u-1',
  email: 'a@b',
  name: 'a',
  tier: 'free' as const,
  searchesRemaining: 5,
};

const okAnalysis = {
  result: { isCanadian: true, product: 'Maple Syrup', confidence: 95 },
  alternatives: [],
};

beforeEach(() => {
  Object.values(mocks).forEach((m) => m.mockReset());
  mocks.useAuth.mockReturnValue({
    isLoggedIn: true,
    user: baseUser,
    refreshSubscriptionData: mocks.refreshSubscriptionData,
  });
  mocks.setupSubscription.mockResolvedValue(undefined);
  mocks.storeSearchHistory.mockResolvedValue('search-123');
  mocks.analyzeProduct.mockResolvedValue(okAnalysis);
});

describe('useProductAnalysis', () => {
  it('redirects anonymous users to /sign-in instead of analyzing', async () => {
    mocks.useAuth.mockReturnValue({ isLoggedIn: false, user: null });

    const { result } = renderHook(() => useProductAnalysis(), { wrapper });
    await act(async () => {
      await result.current.handleImageCapture('data:image/jpeg;base64,xxx');
    });

    expect(mocks.navigate).toHaveBeenCalledWith('/sign-in');
    expect(mocks.analyzeProduct).not.toHaveBeenCalled();
  });

  it('blocks free users at zero remaining and routes them to /pricing', async () => {
    mocks.useAuth.mockReturnValue({
      isLoggedIn: true,
      user: { ...baseUser, searchesRemaining: 0 },
      refreshSubscriptionData: mocks.refreshSubscriptionData,
    });

    const { result } = renderHook(() => useProductAnalysis(), { wrapper });
    await act(async () => {
      await result.current.handleImageCapture('data:image/jpeg;base64,xxx');
    });

    expect(mocks.navigate).toHaveBeenCalledWith('/pricing');
    expect(mocks.analyzeProduct).not.toHaveBeenCalled();
    expect(mocks.toast).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Search limit reached' })
    );
  });

  it('does not block premium users even with low searchesRemaining', async () => {
    mocks.useAuth.mockReturnValue({
      isLoggedIn: true,
      user: { ...baseUser, tier: 'premium', searchesRemaining: 0 },
      refreshSubscriptionData: mocks.refreshSubscriptionData,
    });

    const { result } = renderHook(() => useProductAnalysis(), { wrapper });
    await act(async () => {
      await result.current.handleImageCapture('data:image/jpeg;base64,xxx');
    });

    expect(mocks.analyzeProduct).toHaveBeenCalled();
  });

  it('runs the full happy path: setup → analyze → store → refresh', async () => {
    const { result } = renderHook(() => useProductAnalysis(), { wrapper });
    await act(async () => {
      await result.current.handleImageCapture('data:image/jpeg;base64,xxx');
    });

    await waitFor(() => expect(result.current.result).toEqual(okAnalysis.result));

    expect(mocks.setupSubscription).toHaveBeenCalledWith('u-1');
    expect(mocks.analyzeProduct).toHaveBeenCalledWith('data:image/jpeg;base64,xxx');
    expect(mocks.storeSearchHistory).toHaveBeenCalled();
    expect(mocks.refreshSubscriptionData).toHaveBeenCalled();
    expect(result.current.searchId).toBe('search-123');
  });

  it('does not pass tier to the edge function (server reads it from DB)', async () => {
    const { result } = renderHook(() => useProductAnalysis(), { wrapper });
    await act(async () => {
      await result.current.handleImageCapture('data:image/jpeg;base64,xxx');
    });
    // Single-arg call signature is part of the security contract — the edge
    // function ignores client-supplied tier, and the client must not send it.
    expect(mocks.analyzeProduct).toHaveBeenCalledWith('data:image/jpeg;base64,xxx');
    expect(mocks.analyzeProduct.mock.calls[0]).toHaveLength(1);
  });

  it('toasts and clears loading state when analyze throws', async () => {
    mocks.analyzeProduct.mockRejectedValue(new Error('boom'));

    const { result } = renderHook(() => useProductAnalysis(), { wrapper });
    await act(async () => {
      await result.current.handleImageCapture('data:image/jpeg;base64,xxx');
    });

    expect(mocks.toast).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Analysis Error', variant: 'destructive' })
    );
    expect(result.current.isAnalyzing).toBe(false);
  });

  it('handleReset clears all analysis state', async () => {
    const { result } = renderHook(() => useProductAnalysis(), { wrapper });
    await act(async () => {
      await result.current.handleImageCapture('data:image/jpeg;base64,xxx');
    });

    act(() => result.current.handleReset());

    expect(result.current.capturedImage).toBeNull();
    expect(result.current.result).toBeNull();
    expect(result.current.alternatives).toEqual([]);
    expect(result.current.searchId).toBeNull();
  });

  it('handleUpgrade navigates to pricing', () => {
    const { result } = renderHook(() => useProductAnalysis(), { wrapper });
    act(() => result.current.handleUpgrade());
    expect(mocks.navigate).toHaveBeenCalledWith('/pricing');
  });

  it('handleViewHistory navigates to history', () => {
    const { result } = renderHook(() => useProductAnalysis(), { wrapper });
    act(() => result.current.handleViewHistory());
    expect(mocks.navigate).toHaveBeenCalledWith('/history');
  });
});
