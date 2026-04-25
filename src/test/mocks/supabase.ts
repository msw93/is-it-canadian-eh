import { vi } from 'vitest';

// Chainable Supabase query builder mock. Each terminal method (maybeSingle,
// single, insert-returning, etc.) returns the configured result.
type MockResult<T = unknown> = { data: T | null; error: unknown };

export const createQueryMock = (result: MockResult) => {
  const chain = {
    select: vi.fn(() => chain),
    eq: vi.fn(() => chain),
    order: vi.fn(() => chain),
    insert: vi.fn(() => chain),
    update: vi.fn(() => chain),
    delete: vi.fn(() => chain),
    maybeSingle: vi.fn(() => Promise.resolve(result)),
    single: vi.fn(() => Promise.resolve(result)),
    then: (onResolve: (r: MockResult) => unknown) => Promise.resolve(result).then(onResolve),
  };
  return chain;
};
