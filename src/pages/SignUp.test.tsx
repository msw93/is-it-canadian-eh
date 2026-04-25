import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  signUp: vi.fn(),
  toast: vi.fn(),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return { ...actual, useNavigate: () => mocks.navigate };
});

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { auth: { signUp: mocks.signUp } },
}));

vi.mock('@/components/ui/use-toast', () => ({ toast: mocks.toast }));

import SignUp from './SignUp';

const renderPage = () =>
  render(
    <MemoryRouter>
      <SignUp />
    </MemoryRouter>
  );

beforeEach(() => {
  Object.values(mocks).forEach((m) => m.mockReset());
});

describe('SignUp page', () => {
  it('renders the full name, email, and password fields', () => {
    renderPage();
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it('shows the confirmation screen on a successful sign-up', async () => {
    mocks.signUp.mockResolvedValue({ data: {}, error: null });
    renderPage();

    await userEvent.type(screen.getByLabelText(/full name/i), 'Alice');
    await userEvent.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'pw12345678');
    await userEvent.click(screen.getByRole('button', { name: /^sign up$/i }));

    await waitFor(() => {
      expect(mocks.signUp).toHaveBeenCalledWith({
        email: 'alice@example.com',
        password: 'pw12345678',
        options: { data: { full_name: 'Alice' } },
      });
    });
    expect(await screen.findByText(/alice@example\.com/)).toBeInTheDocument();
  });

  it('toasts the supabase error message when sign-up fails', async () => {
    mocks.signUp.mockResolvedValue({ data: null, error: { message: 'Email taken' } });
    renderPage();

    await userEvent.type(screen.getByLabelText(/full name/i), 'Alice');
    await userEvent.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'pw12345678');
    await userEvent.click(screen.getByRole('button', { name: /^sign up$/i }));

    await waitFor(() => {
      expect(mocks.toast).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Error creating account',
          description: 'Email taken',
          variant: 'destructive',
        })
      );
    });
  });
});
