
import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { toast } from "@/components/ui/use-toast";
import { useAuth } from '@/hooks/useAuth';
import AuthDebug from '@/components/AuthDebug';

const SignIn: React.FC = () => {
  console.log("SignIn: Component rendering");
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const { login, isLoggedIn, isAuthInitialized } = useAuth();
  
  // Get the intended destination from location state, or default to '/app'
  const from = location.state?.from?.pathname || '/app';
  console.log(`SignIn: Redirect destination after login will be: ${from}`);
  
  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Effect to redirect if already logged in
  useEffect(() => {
    console.log(`SignIn: useEffect triggered - isLoggedIn: ${isLoggedIn}, isAuthInitialized: ${isAuthInitialized}`);
    
    // Only redirect if auth is initialized and user is logged in
    if (isAuthInitialized && isLoggedIn) {
      console.log(`SignIn: User is logged in and auth is initialized, navigating to ${from}`);
      navigate(from, { replace: true });
    }
  }, [isLoggedIn, isAuthInitialized, navigate, from]);

  const onSubmit = async (data: { email: string; password: string }) => {
    console.log(`SignIn: onSubmit called with email: ${data.email}`);
    if (isLoading) {
      console.log("SignIn: Submission blocked - already loading");
      return;
    }
    
    setIsLoading(true);
    console.log("SignIn: Setting isLoading to true");
    
    try {
      console.log("SignIn: Attempting to call login method");
      await login(data.email, data.password);
      
      console.log("SignIn: Login method completed successfully");
      toast({
        title: "Login successful",
        description: "Welcome back!",
      });
      
      // The navigation will be handled by the useEffect above once isLoggedIn becomes true
    } catch (error: any) {
      console.error("SignIn: Login error:", error);
      toast({
        title: "Error signing in",
        description: error.message || "There was a problem signing in to your account.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      console.log("SignIn: Setting isLoading to false");
    }
  };

  console.log(`SignIn: Rendering component, isLoading: ${isLoading}, isLoggedIn: ${isLoggedIn}, isAuthInitialized: ${isAuthInitialized}`);
  
  // Show loading state if auth is still initializing
  if (!isAuthInitialized) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-canada-light">
        <div className="w-full max-w-md p-6 rounded-lg bg-white/90 backdrop-blur-sm shadow-lg">
          <div className="text-center">
            <h1 className="text-2xl font-semibold text-canada-red">Loading...</h1>
            <p className="text-gray-600">Checking authentication status</p>
          </div>
          
          <AuthDebug />
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-canada-light relative">
      <div className="absolute inset-0 maple-leaf-pattern opacity-10 pointer-events-none"></div>
      
      <div className="w-full max-w-md p-6 rounded-lg bg-white/90 backdrop-blur-sm shadow-lg border border-gray-200">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-canada-red">Welcome Back, Eh?</h1>
          <p className="text-gray-600">Sign in to your account</p>
        </div>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="you@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Button type="submit" className="w-full bg-canada-red hover:bg-canada-red/90" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </Form>
        
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Don't have an account?{" "}
            <Link to="/sign-up" className="text-canada-red hover:underline">
              Sign Up
            </Link>
          </p>
          
          <button 
            onClick={() => navigate('/')} 
            className="mt-2 text-sm text-gray-600 hover:text-gray-800"
          >
            ← Back to home
          </button>
        </div>
        
        {/* Add auth debug panel for development */}
        <AuthDebug />
      </div>
    </div>
  );
};

export default SignIn;
