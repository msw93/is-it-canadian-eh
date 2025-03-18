
import React from 'react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, CreditCard } from 'lucide-react';
import { PricingTier } from '@/types/pricing';

interface PricingCardProps {
  tier: PricingTier;
  title: string;
  price: string;
  description: string;
  features: string[];
  isCurrentPlan: boolean;
  searchesRemaining?: number;
  onSubscribe: () => void;
  isPremium?: boolean;
}

const PricingCard: React.FC<PricingCardProps> = ({
  tier,
  title,
  price,
  description,
  features,
  isCurrentPlan,
  searchesRemaining,
  onSubscribe,
  isPremium = false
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
        
        <Button 
          onClick={onSubscribe} 
          variant={isPremium ? "default" : "outline"}
          className={`w-full ${isPremium ? 'bg-canada-red hover:bg-canada-red/90 shadow' : ''}`}
          disabled={isCurrentPlan}
        >
          {isPremium && <CreditCard className="h-4 w-4 mr-2" />}
          {isCurrentPlan ? 'Current Plan' : 'Subscribe Now'}
        </Button>
      </div>
    </Card>
  );
};

export default PricingCard;
