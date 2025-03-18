
export type PricingTier = 'free' | 'premium';

export interface PricingPlan {
  tier: PricingTier;
  title: string;
  price: string;
  description: string;
  features: string[];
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
    ]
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
    ]
  }
];
