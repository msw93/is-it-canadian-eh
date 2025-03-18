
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
import { Toaster } from "@/components/ui/toaster";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AppVersion from './components/AppVersion';
import Landing from './pages/Landing';
import Index from './pages/Index';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

// Protected route component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  console.log("ProtectedRoute: Component rendering");
  const { isLoggedIn, isAuthInitialized } = useAuth();
  const location = useLocation();
  
  console.log("ProtectedRoute: Checking auth - isLoggedIn:", isLoggedIn, "isAuthInitialized:", isAuthInitialized);
  
  // Show loading state while auth is initializing
  if (!isAuthInitialized) {
    console.log('ProtectedRoute: Auth not initialized yet, showing loading state');
    return (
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
  }
  
  if (!isLoggedIn) {
    console.log('ProtectedRoute: User not logged in, redirecting to /sign-in');
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }
  
  console.log('ProtectedRoute: User is logged in, rendering children');
  return <>{children}</>;
};

// Admin route component
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { isLoggedIn, isAuthInitialized, user } = useAuth();
  const location = useLocation();
  
  // Show loading state while auth is initializing
  if (!isAuthInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }
  
  if (!isLoggedIn || user?.email !== 'admin@canadiancheck.com') {
    return <Navigate to="/app" state={{ from: location }} replace />;
  }
  
  return <>{children}</>;
};

function App() {
  console.log("App: Component rendering - initializing routes");
  
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Toaster />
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
            {/* Redirect old/invalid routes to appropriate pages */}
            <Route path="/result" element={<Navigate to="/app" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
        <AppVersion />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
