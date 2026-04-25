
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { toast } from "@/components/ui/use-toast";
import EmailConfirmation from '@/components/auth/EmailConfirmation';

const SignUp: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  
  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
      fullName: "",
    },
  });

  const onSubmit = async (data: { email: string; password: string; fullName: string }) => {
    setIsLoading(true);
    
    try {
      // Create new user with Supabase
      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
          },
        },
      });
      
      // Supabase returns a plain object (not an Error). Wrap so downstream
      // `instanceof Error` narrowing works in the catch block.
      if (error) throw new Error(error.message);
      
      // Set the email for confirmation screen
      setRegisteredEmail(data.email);
      setShowConfirmation(true);
      
      toast({
        title: "Account created successfully",
        description: "Please check your email to confirm your account.",
      });
    } catch (error: unknown) {
      toast({
        title: "Error creating account",
        description: error instanceof Error ? error.message : "There was a problem creating your account.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (showConfirmation) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-canada-light relative">
        <div className="absolute inset-0 maple-leaf-pattern opacity-10 pointer-events-none"></div>
        <div className="w-full max-w-md p-6 rounded-lg bg-white/90 backdrop-blur-sm shadow-lg border border-gray-200">
          <EmailConfirmation email={registeredEmail} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-canada-light relative">
      <div className="absolute inset-0 maple-leaf-pattern opacity-10 pointer-events-none"></div>
      
      <div className="w-full max-w-md p-6 rounded-lg bg-white/90 backdrop-blur-sm shadow-lg border border-gray-200">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-canada-red">Join Us, Eh?</h1>
          <p className="text-gray-600">Create your account</p>
        </div>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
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
              {isLoading ? "Creating account..." : "Sign Up"}
            </Button>
          </form>
        </Form>
        
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{" "}
            <Link to="/sign-in" className="text-canada-red hover:underline">
              Sign In
            </Link>
          </p>
          
          <button 
            onClick={() => navigate('/')} 
            className="mt-2 text-sm text-gray-600 hover:text-gray-800"
          >
            ← Back to home
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
