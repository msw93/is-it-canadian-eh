
import React from 'react';
import { Button } from "@/components/ui/button";
import { useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';

interface EmailConfirmationProps {
  email: string;
}

const EmailConfirmation: React.FC<EmailConfirmationProps> = ({ email }) => {
  const navigate = useNavigate();
  
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center space-y-6">
      <div className="w-16 h-16 bg-canada-red/10 rounded-full flex items-center justify-center">
        <Mail className="w-8 h-8 text-canada-red" />
      </div>
      
      <h1 className="text-2xl font-semibold text-gray-800">Check your email</h1>
      
      <div className="text-gray-600 max-w-md">
        <p className="mb-2">
          We've sent a confirmation link to: 
        </p>
        <p className="font-medium text-gray-800 mb-4">{email}</p>
        <p>
          Click the link in the email to verify your account and complete the sign-up process.
        </p>
      </div>
      
      <div className="space-y-3 w-full max-w-xs">
        <Button 
          variant="outline" 
          className="w-full" 
          onClick={() => navigate('/sign-in')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to sign in
        </Button>
      </div>
      
      <p className="text-sm text-gray-500">
        Didn't receive an email? Check your spam folder or try signing up again.
      </p>
    </div>
  );
};

export default EmailConfirmation;
