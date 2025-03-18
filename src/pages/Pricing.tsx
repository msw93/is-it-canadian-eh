
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import { toast } from "@/components/ui/use-toast";
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import PricingCard from '@/components/pricing/PricingCard';
import DevTools from '@/components/pricing/DevTools';
import PricingInfo from '@/components/pricing/PricingInfo';
import { pricingPlans, PricingTier } from '@/types/pricing';

const Pricing: React.FC = () => {
  const navigate = useNavigate();
  const { isLoggedIn, user, refreshSubscriptionData } = useAuth();

  const handleSubscribe = async (tier: PricingTier) => {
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
          {pricingPlans.map((plan) => (
            <PricingCard
              key={plan.tier}
              tier={plan.tier}
              title={plan.title}
              price={plan.price}
              description={plan.description}
              features={plan.features}
              isCurrentPlan={isLoggedIn && user?.tier === plan.tier}
              searchesRemaining={user?.searchesRemaining}
              onSubscribe={() => handleSubscribe(plan.tier)}
              isPremium={plan.tier === 'premium'}
            />
          ))}
        </div>
        
        <DevTools 
          isLoggedIn={isLoggedIn} 
          user={user} 
          onPremiumUpgrade={handleDevPremiumUpgrade} 
        />
        
        <PricingInfo />
      </main>
    </div>
  );
};

export default Pricing;
