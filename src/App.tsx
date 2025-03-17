
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import ProductAnalyzer from './components/ProductAnalyzer';
import Result from './components/Result';
import NotFound from './pages/NotFound';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Pricing from './pages/Pricing';
import CameraDebug from './pages/CameraDebug';
import History from './pages/History';
import { AuthProvider } from './contexts/AuthContext';
import { Toaster } from "@/components/ui/toaster";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import SimpleWebcam from './pages/SimpleWebcam';
import AppVersion from './components/AppVersion';
import Landing from './pages/Landing';
import Index from './pages/Index';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Toaster />
        <Router>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/app" element={<Index />} />
            <Route path="/analyze" element={<ProductAnalyzer />} />
            <Route path="/result" element={
              <Result 
                result={null} 
                isLoading={false} 
                onReset={() => {}} 
              />
            } />
            <Route path="/sign-in" element={<SignIn />} />
            <Route path="/sign-up" element={<SignUp />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/history" element={<History />} />
            <Route path="/camera-debug" element={<CameraDebug />} />
            <Route path="/simple-webcam" element={<SimpleWebcam />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
        <AppVersion />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
