import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Supabase client expects these env vars at import time.
// Set them to deterministic values for unit tests before any client module is imported.
import.meta.env.VITE_SUPABASE_URL = 'http://localhost:54321';
import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'test-anon-key';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
