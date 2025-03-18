
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { ArrowRight, Camera, Sparkles, MapPin, ShieldCheck, TrendingUp, DollarSign, Users } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from '@/hooks/useAuth';

const Landing: React.FC = () => {
  const { isLoggedIn, logout } = useAuth();
  
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-white to-canada-light overflow-hidden relative">
      <div className="absolute inset-0 maple-leaf-pattern opacity-10 pointer-events-none"></div>
      
      {/* Hero Section */}
      <main className="flex-1 flex flex-col">
        <nav className="w-full py-4 px-6 flex items-center justify-between bg-white/80 backdrop-blur-sm border-b border-gray-100">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl" role="img" aria-label="Maple Leaf">🍁</span>
            <span className="text-xl font-semibold text-canada-red">Is It Canadian, Eh?</span>
          </Link>
          
          <div className="flex items-center space-x-4">
            {isLoggedIn ? (
              <>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  asChild
                  className="text-gray-700 hover:text-canada-red"
                >
                  <Link to="/history">
                    History
                  </Link>
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={logout}
                  className="text-gray-700 hover:text-canada-red"
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  asChild
                  className="text-gray-700 hover:text-canada-red"
                >
                  <Link to="/sign-in">
                    Sign In
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="border-canada-red text-canada-red hover:bg-canada-red/10">
                  <Link to="/sign-up">
                    Sign Up
                  </Link>
                </Button>
              </>
            )}
          </div>
        </nav>
        
        <div className="container mx-auto px-4 py-12 md:py-24 flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 md:pr-12 mb-10 md:mb-0 animate-fade-in">
            <div className="inline-flex items-center justify-center mb-4">
              <span className="chip text-xs font-medium px-3 py-1 rounded-full bg-canada-red/10 text-canada-red">
                New Product Analyzer
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              Discover Truly Canadian Products
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Snap a photo and instantly know if a product is truly made in Canada by a Canadian company.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                asChild 
                size="lg" 
                className="bg-canada-red hover:bg-canada-red/90 shadow-lg group"
              >
                <Link to="/app">
                  Try For Free <Sparkles className="ml-2 group-hover:animate-pulse" />
                </Link>
              </Button>
              <Button 
                asChild 
                variant="outline" 
                size="lg"
                className="border-canada-red text-canada-red hover:bg-canada-red/10"
              >
                <Link to="/pricing">
                  View Pricing <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="md:w-1/2 relative animate-fade-in delay-200">
            <div className="relative z-10 bg-white p-6 rounded-xl border border-gray-200 shadow-xl max-w-md mx-auto">
              <div className="aspect-video bg-gray-100 rounded-lg mb-4 overflow-hidden flex items-center justify-center">
                <Camera className="h-12 w-12 text-gray-400" />
              </div>
              <div className="p-4 bg-green-50 rounded-lg border border-green-100 mb-4">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-green-800">Verified Canadian</h3>
                    <p className="text-sm text-green-700">This product is made by a Canadian company in Canada.</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center text-sm text-gray-500">
                <MapPin className="h-4 w-4 mr-1" /> Made in Toronto, Ontario
              </div>
            </div>
            <div className="absolute -bottom-6 -right-6 bg-soft-yellow h-64 w-64 rounded-full blur-3xl opacity-50 -z-10"></div>
            <div className="absolute -top-6 -left-6 bg-soft-blue h-64 w-64 rounded-full blur-3xl opacity-50 -z-10"></div>
          </div>
        </div>
        
        {/* Economic Impact Section */}
        <div className="bg-gradient-to-r from-canada-red/5 to-canada-light py-16 relative z-10 border-y border-gray-100">
          <div className="container mx-auto px-4">
            <div className="text-center mb-10">
              <span className="chip text-xs font-medium px-3 py-1 rounded-full bg-canada-red/10 text-canada-red mb-3 inline-block">
                Economic Impact
              </span>
              <h2 className="text-2xl md:text-3xl font-bold mb-4">Supporting Local Matters Now More Than Ever</h2>
              <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                With rising economic uncertainty and increasing tariffs, buying Canadian products 
                is crucial for supporting our economy and local communities.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <Card className="border-2 border-gray-100 hover:border-canada-red/20 transition-all shadow-sm hover:shadow-md">
                <CardContent className="pt-6">
                  <div className="mb-4 bg-canada-red/10 w-12 h-12 rounded-full flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-canada-red" />
                  </div>
                  <h3 className="font-semibold text-xl mb-2">Economic Resilience</h3>
                  <p className="text-gray-600">
                    When you buy Canadian, you help strengthen our economy against global market fluctuations and trade uncertainties.
                  </p>
                </CardContent>
              </Card>
              
              <Card className="border-2 border-gray-100 hover:border-canada-red/20 transition-all shadow-sm hover:shadow-md">
                <CardContent className="pt-6">
                  <div className="mb-4 bg-canada-red/10 w-12 h-12 rounded-full flex items-center justify-center">
                    <Users className="h-6 w-6 text-canada-red" />
                  </div>
                  <h3 className="font-semibold text-xl mb-2">Community Support</h3>
                  <p className="text-gray-600">
                    Supporting Canadian businesses means investing in local communities, creating jobs, and fostering innovation close to home.
                  </p>
                </CardContent>
              </Card>
              
              <Card className="border-2 border-gray-100 hover:border-canada-red/20 transition-all shadow-sm hover:shadow-md">
                <CardContent className="pt-6">
                  <div className="mb-4 bg-canada-red/10 w-12 h-12 rounded-full flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-canada-red" />
                  </div>
                  <h3 className="font-semibold text-xl mb-2">Tariff Insulation</h3>
                  <p className="text-gray-600">
                    Avoid unexpected price increases from international tariffs by choosing products made right here in Canada.
                  </p>
                </CardContent>
              </Card>
            </div>
            
            <div className="text-center mt-10">
              <Button 
                asChild 
                variant="outline" 
                size="lg"
                className="border-canada-red text-canada-red hover:bg-canada-red/10"
              >
                <Link to="/sign-up">
                  Find Canadian Products Today <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
        
        {/* Features Section */}
        <div className="bg-white py-16 relative z-10">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">How It Works</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-soft-green/30 p-6 rounded-lg text-center hover-scale">
                <div className="w-16 h-16 bg-soft-green rounded-full flex items-center justify-center mx-auto mb-4">
                  <Camera className="h-8 w-8 text-green-700" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Take a Photo</h3>
                <p className="text-gray-600">Capture any product with your phone camera in seconds.</p>
              </div>
              
              <div className="bg-soft-blue/30 p-6 rounded-lg text-center hover-scale">
                <div className="w-16 h-16 bg-soft-blue rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="h-8 w-8 text-blue-700" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 4.75V19.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
                    <path d="M18.2501 8.74994L5.75006 15.2499" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
                    <path d="M18.2501 15.25L5.75006 8.74997" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">Instant Analysis</h3>
                <p className="text-gray-600">Our AI examines origins and manufacturing details in seconds.</p>
              </div>
              
              <div className="bg-soft-peach/30 p-6 rounded-lg text-center hover-scale">
                <div className="w-16 h-16 bg-soft-peach rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="h-8 w-8 text-red-700" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Discover Alternatives</h3>
                <p className="text-gray-600">Find truly Canadian alternatives for non-Canadian products.</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="bg-white py-8 border-t border-gray-100">
        <div className="container mx-auto px-4 md:flex md:items-center md:justify-between text-center md:text-left">
          <p className="text-gray-500 text-sm">Made with 🍁 in Canada</p>
          <div className="mt-4 md:mt-0">
            <ul className="flex flex-wrap justify-center md:justify-end gap-6">
              <li><Link to="/pricing" className="text-sm text-gray-500 hover:text-canada-red">Pricing</Link></li>
              <li><Link to="/app" className="text-sm text-gray-500 hover:text-canada-red">Try It</Link></li>
              <li><Link to="/sign-in" className="text-sm text-gray-500 hover:text-canada-red">Sign In</Link></li>
              <li><Link to="/sign-up" className="text-sm text-gray-500 hover:text-canada-red">Sign Up</Link></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
