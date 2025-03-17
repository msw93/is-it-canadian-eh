
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import Header from '@/components/Header';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/use-toast";
import { Check, X, Calendar, ArrowLeft } from 'lucide-react';

interface SearchHistoryItem {
  id: string;
  product_name: string;
  company_name: string;
  is_canadian: boolean;
  confidence: number;
  created_at: string;
  image_url?: string;
  alternatives: Array<{
    id: string;
    name: string;
    description: string;
    location?: string;
    website?: string;
    recommended?: boolean;
  }>;
}

const History: React.FC = () => {
  const { isLoggedIn, user } = useAuth();
  const navigate = useNavigate();
  const [searches, setSearches] = useState<SearchHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/sign-in');
      return;
    }

    const fetchSearchHistory = async () => {
      try {
        setIsLoading(true);
        
        // Fetch search history
        const { data: searchesData, error: searchesError } = await supabase
          .from('product_searches')
          .select('*')
          .order('created_at', { ascending: false });
          
        if (searchesError) throw searchesError;
        
        // Fetch images for each search
        const searchIds = searchesData.map(search => search.id);
        const { data: imagesData, error: imagesError } = await supabase
          .from('product_images')
          .select('*')
          .in('search_id', searchIds);
          
        if (imagesError) throw imagesError;
        
        // Fetch alternatives for each search
        const { data: alternativesData, error: alternativesError } = await supabase
          .from('alternative_products')
          .select('*')
          .in('search_id', searchIds);
          
        if (alternativesError) throw alternativesError;
        
        // Combine the data
        const searchesWithDetails = searchesData.map(search => {
          const image = imagesData.find(img => img.search_id === search.id);
          const alternatives = alternativesData.filter(alt => alt.search_id === search.id);
          
          return {
            ...search,
            image_url: image?.image_url,
            alternatives: alternatives || []
          };
        });
        
        setSearches(searchesWithDetails);
      } catch (error) {
        console.error('Error fetching search history:', error);
        toast({
          title: "Error loading history",
          description: "Could not load your search history.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSearchHistory();
  }, [isLoggedIn, navigate]);

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="min-h-screen flex flex-col bg-canada-light relative overflow-hidden">
      <div className="absolute inset-0 maple-leaf-pattern opacity-10 pointer-events-none"></div>
      
      <Header />
      
      <main className="flex-1 flex flex-col py-8 px-4 relative z-10">
        <div className="max-w-2xl mx-auto w-full">
          <div className="flex items-center mb-6">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('/app')}
              className="text-gray-600 hover:text-gray-900 mr-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <h1 className="text-2xl font-semibold">Your Search History</h1>
          </div>
          
          {isLoading ? (
            <div className="flex items-center justify-center h-40">
              <div className="w-12 h-12 relative">
                <div className="maple-leaf absolute inset-0 bg-canada-red animate-maple-spin"></div>
              </div>
            </div>
          ) : searches.length === 0 ? (
            <Card className="p-8 text-center">
              <h3 className="font-medium text-lg mb-2">No search history yet</h3>
              <p className="text-gray-600 mb-4">You haven't scanned any products yet.</p>
              <Button 
                onClick={() => navigate('/app')} 
                className="bg-canada-red hover:bg-canada-red/90"
              >
                Scan a Product
              </Button>
            </Card>
          ) : (
            <div className="space-y-6">
              {searches.map((search) => (
                <Card key={search.id} className="overflow-hidden">
                  <div className="flex flex-col md:flex-row">
                    {search.image_url && (
                      <div className="w-full md:w-1/3 h-40 overflow-hidden">
                        <img 
                          src={search.image_url} 
                          alt={search.product_name} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    
                    <div className="p-4 flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-medium text-lg">{search.product_name}</h3>
                          <p className="text-sm text-gray-600">{search.company_name}</p>
                        </div>
                        
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                          search.is_canadian 
                            ? 'bg-canada-red/10 text-canada-red' 
                            : 'bg-gray-100 text-gray-500'
                        }`}>
                          {search.is_canadian ? (
                            <Check className="h-5 w-5" />
                          ) : (
                            <X className="h-5 w-5" />
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center text-xs text-gray-500 mb-3">
                        <Calendar className="h-3 w-3 mr-1" />
                        {formatDate(search.created_at)}
                        {search.confidence && (
                          <span className="ml-3">Confidence: {search.confidence}%</span>
                        )}
                      </div>
                      
                      {search.alternatives && search.alternatives.length > 0 && (
                        <div className="mt-3">
                          <Separator className="my-2" />
                          <p className="text-xs font-medium text-gray-600 mb-2">
                            Alternative Canadian Products:
                          </p>
                          <div className="space-y-1">
                            {search.alternatives.map(alt => (
                              <div key={alt.id} className="text-sm">
                                <span className="font-medium">{alt.name}</span>
                                {alt.description && (
                                  <span className="text-gray-600"> - {alt.description}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
          
          {/* Premium upsell for free users */}
          {user?.tier === 'free' && (
            <Card className="mt-8 p-6 border-yellow-200 bg-yellow-50">
              <h3 className="font-medium text-lg mb-2">Upgrade to Premium</h3>
              <p className="text-gray-700 mb-4">
                Get unlimited history storage, detailed product analytics, and more alternatives with our Premium plan.
              </p>
              <Button 
                onClick={() => navigate('/pricing')} 
                className="bg-canada-red hover:bg-canada-red/90"
              >
                Upgrade Now
              </Button>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};

export default History;
