
import React from 'react';
import { Check, X } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const Pricing = () => {
  const navigate = useNavigate();
  const { isLoggedIn, openLogin } = useAuth();

  const handleSubscribe = (tier: 'free' | 'premium') => {
    if (!isLoggedIn) {
      openLogin(() => {
        if (tier === 'premium') {
          // Would redirect to payment page in a real implementation
          console.log('Redirecting to payment for premium');
        } else {
          navigate('/');
        }
      });
    } else {
      if (tier === 'premium') {
        // Would redirect to payment page in a real implementation
        console.log('Redirecting to payment for premium');
      } else {
        navigate('/');
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canada-light relative overflow-hidden">
      <div className="absolute inset-0 maple-leaf-pattern opacity-10 pointer-events-none"></div>
      
      <main className="flex-1 flex flex-col items-center py-12 px-4 relative z-10">
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-3xl font-semibold mb-3">Choose Your Plan, Eh?</h1>
          <p className="text-gray-600 max-w-lg mx-auto">
            Pick the plan that works best for you and start discovering Canadian products today.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl mx-auto">
          {/* Free Tier */}
          <Card className="relative overflow-hidden border-2 border-gray-200 shadow-md animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <CardHeader className="pb-4">
              <CardTitle className="text-xl">Maple Starter</CardTitle>
              <CardDescription>Perfect for occasional checks</CardDescription>
              <div className="mt-2">
                <span className="text-3xl font-bold">Free</span>
                <span className="text-gray-500 ml-1">forever</span>
              </div>
            </CardHeader>
            <CardContent className="pb-4">
              <ul className="space-y-3">
                <li className="flex items-center">
                  <Check className="h-5 w-5 text-green-500 mr-2" />
                  <span>5 product checks per month</span>
                </li>
                <li className="flex items-center">
                  <Check className="h-5 w-5 text-green-500 mr-2" />
                  <span>Basic Canadian product information</span>
                </li>
                <li className="flex items-center text-gray-400">
                  <X className="h-5 w-5 text-gray-300 mr-2" />
                  <span>Unlimited searches</span>
                </li>
                <li className="flex items-center text-gray-400">
                  <X className="h-5 w-5 text-gray-300 mr-2" />
                  <span>Save favorite products</span>
                </li>
                <li className="flex items-center text-gray-400">
                  <X className="h-5 w-5 text-gray-300 mr-2" />
                  <span>Premium Canadian alternatives</span>
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => handleSubscribe('free')}
              >
                Get Started
              </Button>
            </CardFooter>
          </Card>
          
          {/* Premium Tier */}
          <Card className="relative overflow-hidden border-2 border-canada-red bg-white shadow-md animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <div className="absolute top-0 right-0 -mt-2 -mr-2 bg-canada-red text-white text-xs font-bold py-1 px-3 rounded-bl-lg transform rotate-0">
              Most Popular
            </div>
            <CardHeader className="pb-4">
              <CardTitle className="text-xl">True North Premium</CardTitle>
              <CardDescription>For Canadian product enthusiasts</CardDescription>
              <div className="mt-2">
                <span className="text-3xl font-bold">$10</span>
                <span className="text-gray-500 ml-1">/ month</span>
              </div>
            </CardHeader>
            <CardContent className="pb-4">
              <ul className="space-y-3">
                <li className="flex items-center">
                  <Check className="h-5 w-5 text-green-500 mr-2" />
                  <span><strong>Unlimited</strong> product checks</span>
                </li>
                <li className="flex items-center">
                  <Check className="h-5 w-5 text-green-500 mr-2" />
                  <span>Detailed Canadian product information</span>
                </li>
                <li className="flex items-center">
                  <Check className="h-5 w-5 text-green-500 mr-2" />
                  <span>Save favorite Canadian products</span>
                </li>
                <li className="flex items-center">
                  <Check className="h-5 w-5 text-green-500 mr-2" />
                  <span>Premium Canadian alternatives</span>
                </li>
                <li className="flex items-center">
                  <Check className="h-5 w-5 text-green-500 mr-2" />
                  <span>Monthly Canadian product newsletter</span>
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full bg-canada-red hover:bg-canada-red/90"
                onClick={() => handleSubscribe('premium')}
              >
                Go Premium
              </Button>
            </CardFooter>
          </Card>
        </div>
      </main>
      
      <footer className="py-4 px-6 text-center text-sm text-gray-500">
        <p>Made with 🍁 in Canada</p>
      </footer>
    </div>
  );
};

export default Pricing;
