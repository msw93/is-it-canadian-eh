
// This is a mock implementation for the prototype
// In a real app, you would integrate with OpenAI API

export interface Alternative {
  name: string;
  description: string;
  location?: string;
  website?: string;
  recommended?: boolean;
}

export interface AnalysisDetails {
  origin?: string;
  company?: string;
  notes?: string;
}

export interface AnalysisResult {
  isCanadian: boolean;
  product?: string;
  company?: string;
  confidence?: number;
  details?: AnalysisDetails;
}

// Mock data for demonstration
const MOCK_RESULTS: Record<string, {
  result: AnalysisResult;
  alternatives: Alternative[];
}> = {
  canadian: {
    result: {
      isCanadian: true,
      product: "Maple Syrup",
      company: "Canadian Heritage Syrup Co.",
      confidence: 95,
      details: {
        origin: "Quebec, Canada",
        company: "Family-owned Canadian business since 1967",
        notes: "This product is certified 100% Canadian maple syrup, harvested and processed in Quebec."
      }
    },
    alternatives: []
  },
  nonCanadian: {
    result: {
      isCanadian: false,
      product: "Cola Beverage",
      company: "International Soda Corp.",
      confidence: 92,
      details: {
        origin: "United States",
        company: "American multinational corporation",
        notes: "This product is manufactured in the United States and distributed globally."
      }
    },
    alternatives: [
      {
        name: "Canuck Cola",
        description: "Premium craft cola made with Canadian spring water and organic cane sugar.",
        location: "British Columbia, Canada",
        website: "https://example.com/canuckcola",
        recommended: true
      },
      {
        name: "Northern Fizz",
        description: "All-natural carbonated beverages made with Canadian ingredients.",
        location: "Ontario, Canada",
        website: "https://example.com/northernfizz"
      },
      {
        name: "True North Soda",
        description: "Small-batch artisanal sodas with unique Canadian-inspired flavors.",
        location: "Alberta, Canada",
        website: "https://example.com/truenorthsoda"
      }
    ]
  }
};

export const analyzeProduct = async (imageDataUrl: string): Promise<{
  result: AnalysisResult;
  alternatives: Alternative[];
}> => {
  // Simulate API call
  console.log("Analyzing product from image:", imageDataUrl.substring(0, 50) + "...");
  
  // For demo purposes, randomly choose between Canadian and non-Canadian results
  const isCanadian = Math.random() > 0.5;
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 2500));
  
  return isCanadian ? MOCK_RESULTS.canadian : MOCK_RESULTS.nonCanadian;
};

// In a real implementation, you would have:
// 1. A function to send the image to OpenAI's API
// 2. Logic to parse the API response
// 3. Error handling for API issues
// 4. Proper authentication with API keys
