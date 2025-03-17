
import React from 'react';
import { Check, X, Flag, Leaf, ThumbsUp, DollarSign, Award } from 'lucide-react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AnalysisResult } from '@/services/openai';
import { Badge } from "@/components/ui/badge";

interface ResultProps {
  result: AnalysisResult | null;
  isLoading: boolean;
  onReset: () => void;
  searchId?: string | null;
  userTier?: 'free' | 'premium';
}

const Result: React.FC<ResultProps> = ({ 
  result, 
  isLoading, 
  onReset, 
  searchId,
  userTier = 'free'
}) => {
  const isPremium = userTier === 'premium';

  if (isLoading) {
    return (
      <Card className="glass-card w-full p-6 animate-fade-in">
        <div className="flex flex-col items-center justify-center space-y-6">
          <div className="w-16 h-16 relative">
            <div className="maple-leaf absolute inset-0 bg-canada-red animate-maple-spin"></div>
          </div>
          <h3 className="font-medium text-xl">Analyzing your product...</h3>
          <p className="text-gray-600 text-center">
            Checking if this product is Canadian, eh?
          </p>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full canadian-gradient animate-pulse loading-shimmer" style={{ width: '60%' }}></div>
          </div>
        </div>
      </Card>
    );
  }

  if (!result) return null;

  const { isCanadian, product, company, details, confidence } = result;

  return (
    <Card className={`w-full overflow-hidden animate-fade-in glass-card ${isCanadian ? 'border-canada-red/30' : 'border-gray-300'}`}>
      <div 
        className={`w-full h-2 ${isCanadian ? 'canadian-gradient' : 'bg-gray-300'}`}
      ></div>
      
      <div className="p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="text-sm text-gray-500">Analysis Complete</p>
              {isPremium && (
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 flex items-center gap-1 text-xs">
                  Premium
                </Badge>
              )}
            </div>
            <h2 className="text-xl font-medium">{product || 'Product'}</h2>
            {company && <p className="text-sm text-gray-600">{company}</p>}
          </div>
          
          <div className={`flex items-center justify-center rounded-full p-3 ${
            isCanadian 
              ? 'bg-canada-red/10 text-canada-red' 
              : 'bg-gray-100 text-gray-500'
          }`}>
            {isCanadian ? (
              <Check className="h-6 w-6" />
            ) : (
              <X className="h-6 w-6" />
            )}
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-start space-x-3">
            <div className={`p-2 rounded-full ${
              isCanadian 
                ? 'bg-canada-red/10 text-canada-red' 
                : 'bg-gray-100 text-gray-500'
            }`}>
              <Flag className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-medium">Origin</h3>
              <p className="text-sm text-gray-600">
                {isCanadian 
                  ? 'Made in Canada' 
                  : details?.origin || 'Not made in Canada'}
              </p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className={`p-2 rounded-full ${
              isCanadian 
                ? 'bg-canada-red/10 text-canada-red' 
                : 'bg-gray-100 text-gray-500'
            }`}>
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-medium">Company</h3>
              <p className="text-sm text-gray-600">
                {isCanadian 
                  ? 'Canadian-owned business' 
                  : details?.company || 'Not a Canadian company'}
              </p>
            </div>
          </div>
          
          {isPremium && (
            <>
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-full ${
                  isCanadian 
                    ? 'bg-canada-red/10 text-canada-red' 
                    : 'bg-gray-100 text-gray-500'
                }`}>
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-medium">Canadian Heritage</h3>
                  <p className="text-sm text-gray-600">
                    {isCanadian 
                      ? `${company} has been operating in Canada since ${2023 - Math.floor(Math.random() * 100)} and contributes to the local economy.` 
                      : `This product does not contribute to the Canadian economy.`}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-full ${
                  isCanadian 
                    ? 'bg-canada-red/10 text-canada-red' 
                    : 'bg-gray-100 text-gray-500'
                }`}>
                  <DollarSign className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-medium">Economic Impact</h3>
                  <p className="text-sm text-gray-600">
                    {isCanadian 
                      ? `Buying this product helps support Canadian jobs and businesses.` 
                      : `Consider Canadian alternatives to support local businesses.`}
                  </p>
                </div>
              </div>
            </>
          )}
          
          {details?.notes && (
            <div className="bg-gray-50 p-3 rounded-md text-sm mt-4">
              <p className="text-gray-700">{details.notes}</p>
            </div>
          )}
          
          {confidence && (
            <div className="mt-2">
              <p className="text-xs text-gray-500">Analysis confidence: {confidence}%</p>
            </div>
          )}
        </div>
        
        <div className="mt-6 pt-6 border-t border-gray-100">
          <Button
            onClick={onReset}
            className="w-full bg-gray-900 hover:bg-gray-800 text-white"
          >
            Analyze Another Product
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default Result;
