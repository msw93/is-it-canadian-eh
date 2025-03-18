
import React from 'react';
import { Card } from "@/components/ui/card";
import { Check } from 'lucide-react';
import { PricingTier } from '@/types/pricing';
import StripeCheckout from './StripeCheckout';

interface PricingCardProps {
  tier: PricingTier;
  title: string;
  price: string;
  description: string;
  features: string[];
  isCurrentPlan: boolean;
  searchesRemaining?: number;
  isPremium?: boolean;
  priceId: string;
}

const PricingCard: React.FC<PricingCardProps> = ({
  tier,
  title,
  price,
  description,
  features,
  isCurrentPlan,
  searchesRemaining,
  isPremium = false,
  priceId
}) => {
  return (
    <Card className={`p-6 ${isPremium ? 'border-yellow-200 bg-yellow-50' : 'border-gray-200'} flex flex-col h-full relative overflow-hidden`}>
      {isPremium && (
        <div className="absolute top-0 right-0 bg-canada-red text-white px-3 py-1 text-xs font-medium">
          POPULAR
        </div>
      )}
      
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">{title}</h2>
        <p className="text-3xl font-bold mb-4">{price} <span className="text-sm font-normal text-gray-500">/month</span></p>
        <p className={`${isPremium ? 'text-gray-700' : 'text-gray-600'}`}>{description}</p>
      </div>
      
      <div className="space-y-3 mb-6 flex-grow">
        {features.map((feature, index) => (
          <div key={index} className="flex items-start">
            <Check className={`h-5 w-5 ${isPremium ? 'text-green-600' : 'text-green-500'} mr-2 mt-0.5`} />
            <p className={`${isPremium ? 'text-gray-800' : 'text-gray-700'}`} dangerouslySetInnerHTML={{ __html: feature }} />
          </div>
        ))}
      </div>
      
      <div className="space-y-3">
        {tier === 'free' && searchesRemaining !== undefined && isCurrentPlan && (
          <div className="text-sm text-gray-500 text-center">
            You have <span className="font-medium">{searchesRemaining}</span> searches remaining
          </div>
        )}
        
        <StripeCheckout 
          tier={tier} 
          priceId={priceId} 
          isCurrentPlan={isCurrentPlan} 
        />
      </div>
    </Card>
  );
};

export default PricingCard;
