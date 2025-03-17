
import React from 'react';
import { ExternalLink, ThumbsUp } from 'lucide-react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alternative } from '@/services/openai';

interface AlternativesProps {
  alternatives: Alternative[];
  isLoading: boolean;
  isPremium?: boolean;
}

const Alternatives: React.FC<AlternativesProps> = ({ alternatives, isLoading, isPremium }) => {
  if (isLoading) {
    return (
      <Card className="w-full p-6 animate-fade-in glass-card">
        <h3 className="font-medium text-lg mb-4">Finding Canadian Alternatives...</h3>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-gray-100 rounded-lg p-4 animate-pulse">
              <div className="h-5 bg-gray-100 rounded w-1/3 mb-2"></div>
              <div className="h-4 bg-gray-100 rounded w-full mb-2"></div>
              <div className="h-4 bg-gray-100 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (!alternatives.length) return null;

  return (
    <Card className="w-full p-6 animate-fade-in glass-card">
      <div className="flex items-center space-x-2 mb-4">
        <h3 className="font-medium text-lg">Canadian Alternatives</h3>
        <span className="bg-canada-accent text-xs px-2 py-1 rounded-full text-gray-700">
          {alternatives.length} found
        </span>
      </div>
      
      <div className="space-y-4">
        {alternatives.map((alternative, index) => (
          <div 
            key={index}
            className="border border-gray-100 hover:border-canada-red/20 rounded-lg p-4 transition-all duration-300 hover:shadow-sm animate-fade-in-up"
            style={{ animationDelay: `${index * 150}ms` }}
          >
            <h4 className="font-medium text-base flex items-center">
              {alternative.name}
              {alternative.recommended && (
                <span className="ml-2 inline-flex items-center text-xs px-2 py-0.5 rounded-full bg-canada-red/10 text-canada-red">
                  <ThumbsUp className="h-3 w-3 mr-1" />
                  Recommended
                </span>
              )}
            </h4>
            
            <p className="text-sm text-gray-600 my-1">{alternative.description}</p>
            
            {alternative.location && (
              <p className="text-xs text-gray-500">Made in {alternative.location}</p>
            )}
            
            {alternative.website && (
              <a 
                href={alternative.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-xs text-canada-red hover:text-canada-red/80 mt-2"
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                Visit Website
              </a>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
};

export default Alternatives;
