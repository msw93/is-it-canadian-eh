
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
  },
  food: {
    result: {
      isCanadian: true,
      product: "Organic Maple Cookies",
      company: "Northland Bakery",
      confidence: 88,
      details: {
        origin: "Ontario, Canada",
        company: "Family-owned bakery operating since 1985",
        notes: "Uses locally sourced organic ingredients and traditional recipes."
      }
    },
    alternatives: []
  },
  electronics: {
    result: {
      isCanadian: false,
      product: "Wireless Headphones",
      company: "TechGlobal Inc.",
      confidence: 94,
      details: {
        origin: "China",
        company: "Multinational electronics manufacturer",
        notes: "Designed in California, manufactured in Shenzhen, China."
      }
    },
    alternatives: [
      {
        name: "SoundNorth",
        description: "Premium audio products designed and assembled in Canada.",
        location: "Toronto, Canada",
        website: "https://example.com/soundnorth",
        recommended: true
      },
      {
        name: "Maple Audio",
        description: "Canadian-owned audio company focusing on sustainable materials.",
        location: "Vancouver, Canada",
        website: "https://example.com/mapleaudio"
      }
    ]
  },
  clothing: {
    result: {
      isCanadian: true,
      product: "Winter Jacket",
      company: "Northern Outfitters",
      confidence: 91,
      details: {
        origin: "Manitoba, Canada",
        company: "Canadian outdoor clothing specialist since 1974",
        notes: "Designed for extreme Canadian winters, ethically manufactured in Winnipeg."
      }
    },
    alternatives: []
  }
};

// A more deterministic approach based on image data rather than pure randomness
export const analyzeProduct = async (imageDataUrl: string): Promise<{
  result: AnalysisResult;
  alternatives: Alternative[];
}> => {
  // Simulate API call
  console.log("Analyzing product from image:", imageDataUrl.substring(0, 50) + "...");
  
  // Extract a hash value from the image to make a more deterministic decision
  // This will give the same result for the same image
  let hash = 0;
  const sample = imageDataUrl.substring(0, 200); // Use beginning of image data as sample
  
  for (let i = 0; i < sample.length; i++) {
    hash = ((hash << 5) - hash) + sample.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }
  
  // Use the hash to determine which mock result to return
  // This gives a predictable result based on the image content
  let resultKey: string;
  
  // Look for color patterns in the base64 image data to make further decisions
  const hasRedTones = sample.indexOf('255,0,0') > -1 || sample.indexOf('220,20,60') > -1;
  const hasBlueGreenTones = sample.indexOf('0,0,255') > -1 || sample.indexOf('0,255,0') > -1;
  
  if (Math.abs(hash) % 5 === 0) {
    resultKey = 'food';
  } else if (Math.abs(hash) % 5 === 1) {
    resultKey = 'electronics';
  } else if (Math.abs(hash) % 5 === 2) {
    resultKey = 'clothing';
  } else {
    // Use image color hints for determining Canadian vs non-Canadian
    // Red tones might indicate Canadian colors (like the flag)
    resultKey = hasRedTones ? 'canadian' : 'nonCanadian';
  }
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));
  
  return MOCK_RESULTS[resultKey];
};

// In a real implementation, you would have:
// 1. A function to send the image to OpenAI's API
// 2. Logic to parse the API response
// 3. Error handling for API issues
// 4. Proper authentication with API keys
