
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from '@/hooks/useAuth';
import { CreditCard, Loader2 } from 'lucide-react';
import { PricingTier } from '@/types/pricing';
import { supabase } from '@/integrations/supabase/client';

interface StripeCheckoutProps {
  tier: PricingTier;
  priceId: string;
  isCurrentPlan: boolean;
}

const StripeCheckout: React.FC<StripeCheckoutProps> = ({ 
  tier, 
  priceId, 
  isCurrentPlan 
}) => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleSubscribe = async () => {
    if (!user) {
      toast({
        title: "Login required",
        description: "Please sign in to subscribe to a plan.",
      });
      navigate('/sign-in');
      return;
    }

    if (isCurrentPlan) {
      navigate('/app');
      return;
    }

    setLoading(true);
    try {
      // Call the Supabase Edge Function to create a Stripe checkout session
      const { data, error } = await fetch(
        'https://apnlhxmefpogzpibdzkq.functions.supabase.co/create-checkout-session',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
          },
          body: JSON.stringify({
            priceId,
            userId: user.id,
            tier,
            successUrl: `${window.location.origin}/pricing?success=true`,
            cancelUrl: `${window.location.origin}/pricing?canceled=true`
          })
        }
      ).then(r => r.json());

      if (error) throw new Error(error);
      
      // Redirect to Stripe Checkout
      window.location.href = data.url;
    } catch (error) {
      console.error('Error creating checkout session:', error);
      toast({
        title: "Error",
        description: "Could not initiate checkout. Please try again.",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  return (
    <Button 
      onClick={handleSubscribe} 
      variant={tier === 'premium' ? "default" : "outline"}
      className={`w-full ${tier === 'premium' ? 'bg-canada-red hover:bg-canada-red/90 shadow' : ''}`}
      disabled={isCurrentPlan || loading}
    >
      {loading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Processing...
        </>
      ) : (
        <>
          {tier === 'premium' && <CreditCard className="h-4 w-4 mr-2" />}
          {isCurrentPlan ? 'Current Plan' : 'Subscribe Now'}
        </>
      )}
    </Button>
  );
};

export default StripeCheckout;
