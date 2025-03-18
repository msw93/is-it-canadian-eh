
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, CreditCard } from 'lucide-react';
import { toast } from "@/components/ui/use-toast";
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

const Pricing: React.FC = () => {
  const navigate = useNavigate();
  const { isLoggedIn, user, refreshSubscriptionData } = useAuth();

  const handleSubscribe = async (tier: 'free' | 'premium') => {
    if (!isLoggedIn) {
      toast({
        title: "Login required",
        description: "Please sign in to subscribe to a plan.",
      });
      navigate('/sign-in');
      return;
    }

    // For production, this would integrate with Stripe
    if (tier === 'premium') {
      toast({
        title: "Coming Soon",
        description: "Payment integration will be available soon.",
      });
    } else {
      navigate('/app');
    }
  };

  // Development only - direct tier upgrade for testing
  const handleDevPremiumUpgrade = async () => {
    if (!isLoggedIn || !user) {
      toast({
        title: "Login required",
        description: "Please sign in first.",
      });
      return;
    }

    try {
      // Update the user's tier in the database directly (for development testing only)
      const { error } = await supabase
        .from('user_subscriptions')
        .update({ tier: 'premium' })
        .eq('user_id', user.id);

      if (error) {
        console.error('Error updating subscription tier:', error);
        toast({
          title: "Upgrade failed",
          description: "Could not upgrade to premium tier.",
          variant: "destructive",
        });
        return;
      }

      // Refresh the subscription data
      await refreshSubscriptionData();

      toast({
        title: "Premium Activated",
        description: "Your account has been upgraded to premium for testing.",
      });
    } catch (err) {
      console.error('Error in premium upgrade:', err);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canada-light relative overflow-hidden">
      <div className="absolute inset-0 maple-leaf-pattern opacity-10 pointer-events-none"></div>
      
      <Header />
      
      <main className="flex-1 flex flex-col items-center py-12 px-4 relative z-10">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-semibold mb-2">Choose Your Plan</h1>
          <p className="text-gray-600 max-w-md mx-auto">
            Support Canadian businesses and make informed shopping decisions with our premium features.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl w-full">
          {/* Free Plan */}
          <Card className="p-6 border-gray-200 flex flex-col h-full">
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Free</h2>
              <p className="text-3xl font-bold mb-4">$0 <span className="text-sm font-normal text-gray-500">/month</span></p>
              <p className="text-gray-600">Basic product scanning for conscious shoppers.</p>
            </div>
            
            <div className="space-y-3 mb-6 flex-grow">
              <div className="flex items-start">
                <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5" />
                <p className="text-gray-700">10 product checks per month</p>
              </div>
              <div className="flex items-start">
                <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5" />
                <p className="text-gray-700">Basic Canadian product identification</p>
              </div>
              <div className="flex items-start">
                <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5" />
                <p className="text-gray-700">Limited alternatives for non-Canadian products</p>
              </div>
            </div>
            
            <div className="space-y-3">
              {isLoggedIn && user?.tier === 'free' && (
                <div className="text-sm text-gray-500 text-center">
                  You have <span className="font-medium">{user.searchesRemaining}</span> searches remaining
                </div>
              )}
              
              <Button 
                onClick={() => handleSubscribe('free')} 
                variant="outline"
                className="w-full"
                disabled={isLoggedIn && user?.tier === 'free'}
              >
                {isLoggedIn && user?.tier === 'free' ? 'Current Plan' : 'Get Started'}
              </Button>
            </div>
          </Card>
          
          {/* Premium Plan */}
          <Card className="p-6 border-yellow-200 bg-yellow-50 flex flex-col h-full relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-canada-red text-white px-3 py-1 text-xs font-medium">
              POPULAR
            </div>
            
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Premium</h2>
              <p className="text-3xl font-bold mb-4">$4.99 <span className="text-sm font-normal text-gray-500">/month</span></p>
              <p className="text-gray-700">Advanced product analysis for serious supporters of Canadian business.</p>
            </div>
            
            <div className="space-y-3 mb-6 flex-grow">
              <div className="flex items-start">
                <Check className="h-5 w-5 text-green-600 mr-2 mt-0.5" />
                <p className="text-gray-800"><strong>Unlimited</strong> product checks</p>
              </div>
              <div className="flex items-start">
                <Check className="h-5 w-5 text-green-600 mr-2 mt-0.5" />
                <p className="text-gray-800">Detailed product & company analysis</p>
              </div>
              <div className="flex items-start">
                <Check className="h-5 w-5 text-green-600 mr-2 mt-0.5" />
                <p className="text-gray-800">Multiple Canadian alternatives with pricing</p>
              </div>
              <div className="flex items-start">
                <Check className="h-5 w-5 text-green-600 mr-2 mt-0.5" />
                <p className="text-gray-800">Full search history</p>
              </div>
              <div className="flex items-start">
                <Check className="h-5 w-5 text-green-600 mr-2 mt-0.5" />
                <p className="text-gray-800">Monthly Canadian product newsletter</p>
              </div>
            </div>
            
            <Button 
              onClick={() => handleSubscribe('premium')} 
              className="w-full bg-canada-red hover:bg-canada-red/90 shadow"
              disabled={isLoggedIn && user?.tier === 'premium'}
            >
              <CreditCard className="h-4 w-4 mr-2" />
              {isLoggedIn && user?.tier === 'premium' ? 'Current Plan' : 'Subscribe Now'}
            </Button>
          </Card>
        </div>
        
        {/* Development testing controls - only visible in development mode */}
        {import.meta.env.DEV && isLoggedIn && (
          <div className="mt-8 p-4 border border-dashed border-gray-300 rounded-md bg-gray-50 max-w-md">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Developer Testing Tools</h3>
            <div className="flex gap-2 justify-center">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleDevPremiumUpgrade}
                className="text-xs"
              >
                Test Premium Upgrade
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Current tier: <span className="font-medium">{user?.tier}</span>
            </p>
          </div>
        )}
        
        <div className="mt-12 max-w-xl text-center">
          <h3 className="font-medium text-lg mb-2">Why Go Premium?</h3>
          <p className="text-gray-600">
            Our premium plan offers in-depth analysis of product origins, company ownership details, and multiple Canadian alternatives with pricing information. 
            Plus, you'll receive a monthly newsletter featuring new Canadian products and businesses to support the local economy.
          </p>
        </div>
      </main>
    </div>
  );
};

export default Pricing;
