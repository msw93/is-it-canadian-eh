import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import ProductAnalyzer from './components/ProductAnalyzer';
import NotFound from './pages/NotFound';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Pricing from './pages/Pricing';
import History from './pages/History';
import Admin from './pages/Admin';
import { AuthProvider } from './contexts/auth/AuthContext';
import { useAuth } from './hooks/useAuth';
import { Toaster } from '@/components/ui/toaster';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AppVersion from './components/AppVersion';
import Landing from './pages/Landing';
import Index from './pages/Index';
import AuthCallback from './pages/AuthCallback';
import { ErrorBoundary } from './components/ErrorBoundary';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

const AuthLoading = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <p className="text-gray-500 mb-2">Loading...</p>
      <p className="text-gray-400 text-sm">Checking authentication status</p>
      <div className="mt-3 h-1.5 w-24 mx-auto bg-gray-200 overflow-hidden rounded-full">
        <div className="animate-pulse h-full bg-canada-red/50 rounded-full"></div>
      </div>
    </div>
  </div>
);

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isLoggedIn, isAuthInitialized } = useAuth();
  const location = useLocation();

  if (!isAuthInitialized) return <AuthLoading />;
  if (!isLoggedIn) return <Navigate to="/sign-in" state={{ from: location }} replace />;
  return <>{children}</>;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { isLoggedIn, isAuthInitialized, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthInitialized) return <AuthLoading />;
  if (!isLoggedIn || !isAdmin) {
    return <Navigate to="/app" state={{ from: location }} replace />;
  }
  return <>{children}</>;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Toaster />
        <ErrorBoundary>
          <Router>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/app" element={
                <ProtectedRoute>
                  <Index />
                </ProtectedRoute>
              } />
              <Route path="/analyze" element={
                <ProtectedRoute>
                  <ProductAnalyzer />
                </ProtectedRoute>
              } />
              <Route path="/sign-in" element={<SignIn />} />
              <Route path="/sign-up" element={<SignUp />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/history" element={
                <ProtectedRoute>
                  <History />
                </ProtectedRoute>
              } />
              <Route path="/admin" element={
                <AdminRoute>
                  <Admin />
                </AdminRoute>
              } />
              <Route path="/auth/callback" element={<AuthCallback />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Router>
        </ErrorBoundary>
        <AppVersion />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
