
import React from 'react';
import { SignIn as ClerkSignIn } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';

const SignIn: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-canada-light relative">
      <div className="absolute inset-0 maple-leaf-pattern opacity-10 pointer-events-none"></div>
      
      <div className="w-full max-w-md p-6 rounded-lg bg-white/90 backdrop-blur-sm shadow-lg border border-gray-200">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-canada-red">Welcome Back, Eh?</h1>
          <p className="text-gray-600">Sign in to your account</p>
        </div>
        
        <ClerkSignIn 
          routing="path" 
          path="/sign-in" 
          signUpUrl="/sign-up"
          afterSignInUrl="/"
          appearance={{
            elements: {
              rootBox: "w-full mx-auto",
              card: "shadow-none p-0 border-0 bg-transparent",
              headerTitle: "hidden",
              headerSubtitle: "hidden",
              socialButtonsBlockButton: "border border-gray-300 hover:bg-gray-50",
              formButtonPrimary: "bg-canada-red hover:bg-canada-red/90",
              footerAction: "text-canada-red hover:text-canada-red/90",
            }
          }}
        />
        
        <div className="mt-4 text-center">
          <button 
            onClick={() => navigate('/')} 
            className="text-sm text-gray-600 hover:text-gray-800"
          >
            ← Back to home
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
