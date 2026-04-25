import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  login: vi.fn(),
  toast: vi.fn(),
}));

let authState = {
  isLoggedIn: false,
  isAuthInitialized: true,
  login: mocks.login,
};

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mocks.navigate,
    useLocation: () => ({ state: null, pathname: '/sign-in', search: '', hash: '', key: 'x' }),
  };
});

vi.mock('@/hooks/useAuth', () => ({ useAuth: () => authState }));
vi.mock('@/components/ui/use-toast', () => ({ toast: mocks.toast }));

import SignIn from './SignIn';

const renderPage = () =>
  render(
    <MemoryRouter>
      <SignIn />
    </MemoryRouter>
  );

beforeEach(() => {
  Object.values(mocks).forEach((m) => m.mockReset());
  authState = { isLoggedIn: false, isAuthInitialized: true, login: mocks.login };
});

describe('SignIn page', () => {
  it('shows a loading state while auth is still initializing', () => {
    authState = { ...authState, isAuthInitialized: false };
    renderPage();
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('renders the email + password fields and submit button', () => {
    renderPage();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('redirects to /app once the user is signed in', () => {
    authState = { ...authState, isLoggedIn: true };
    renderPage();
    expect(mocks.navigate).toHaveBeenCalledWith('/app', { replace: true });
  });

  it('calls login() with form values on submit', async () => {
    mocks.login.mockResolvedValue(undefined);
    renderPage();

    await userEvent.type(screen.getByLabelText(/email/i), 'me@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'hunter2');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mocks.login).toHaveBeenCalledWith('me@example.com', 'hunter2');
    });
  });

  it('toasts a destructive message on auth failure', async () => {
    mocks.login.mockRejectedValue(new Error('Invalid credentials'));
    renderPage();

    await userEvent.type(screen.getByLabelText(/email/i), 'me@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mocks.toast).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Error signing in',
          description: 'Invalid credentials',
          variant: 'destructive',
        })
      );
    });
  });

  it('falls back to a generic message when the rejection is not an Error', async () => {
    mocks.login.mockRejectedValue('weird');
    renderPage();

    await userEvent.type(screen.getByLabelText(/email/i), 'me@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mocks.toast).toHaveBeenCalledWith(
        expect.objectContaining({
          description: expect.stringContaining('There was a problem'),
        })
      );
    });
  });
});
