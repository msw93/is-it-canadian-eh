
export type PricingTier = 'free' | 'premium';

export interface PricingPlan {
  tier: PricingTier;
  title: string;
  price: string;
  description: string;
  features: string[];
  priceId: string;
}

export const pricingPlans: PricingPlan[] = [
  {
    tier: 'free',
    title: 'Free',
    price: '$0',
    description: 'Basic product scanning for conscious shoppers.',
    features: [
      '10 product checks per month',
      'Basic Canadian product identification',
      'Limited alternatives for non-Canadian products'
    ],
    priceId: '' // Free tier doesn't need a Stripe price ID
  },
  {
    tier: 'premium',
    title: 'Premium',
    price: '$4.99',
    description: 'Advanced product analysis for serious supporters of Canadian business.',
    features: [
      '<strong>Unlimited</strong> product checks',
      'Detailed product & company analysis',
      'Multiple Canadian alternatives with pricing',
      'Full search history',
      'Monthly Canadian product newsletter'
    ],
    priceId: 'price_1O1a2cExampleStripeID' // Replace with your actual Stripe price ID
  }
];
