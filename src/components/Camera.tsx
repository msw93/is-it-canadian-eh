
import React, { useRef, useState, useEffect } from 'react';
import { Camera as CameraIcon, X, Image, AlertCircle, RefreshCcw } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import useCamera from '@/hooks/useCamera';
import { useIsMobile } from '@/hooks/use-mobile';

interface CameraComponentProps {
  onImageCapture: (imageDataUrl: string) => void;
}

const CameraComponent: React.FC<CameraComponentProps> = ({ onImageCapture }) => {
  const isMobile = useIsMobile();
  const {
    videoRef,
    canvasRef,
    isActive,
    error,
    capturedImage,
    startCamera,
    stopCamera,
    captureImage,
    handleFileUpload,
    resetCamera,
    switchCamera
  } = useCamera({ 
    onImageCapture,
    debug: true
  });

  // Log component mount for debugging
  useEffect(() => {
    console.log('Camera component mounted');
    return () => {
      console.log('Camera component unmounted');
    };
  }, []);

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto">
      <Card className="relative overflow-hidden w-full aspect-[3/4] mb-4">
        {/* Pattern overlay - moved below interactive elements */}
        <div className="absolute inset-0 maple-leaf-pattern opacity-10 pointer-events-none"></div>
        
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10">
            <AlertCircle className="w-12 h-12 text-canada-red mb-4" />
            <p className="text-gray-700 mb-4">{error}</p>
            <Button 
              onClick={() => startCamera()}
              className="bg-canada-red hover:bg-canada-red/90 text-white mb-2 cursor-pointer z-20"
              type="button"
            >
              Try Again
            </Button>
          </div>
        )}
        
        {capturedImage ? (
          <div className="relative w-full h-full">
            <img 
              src={capturedImage} 
              alt="Captured" 
              className="object-cover w-full h-full" 
            />
            <Button 
              onClick={() => resetCamera()}
              className="absolute top-4 right-4 bg-black/30 backdrop-blur-sm hover:bg-black/50 rounded-full p-2 cursor-pointer z-20"
              type="button"
            >
              <X className="h-5 w-5 text-white" />
            </Button>
          </div>
        ) : (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline
              muted
              className={`w-full h-full object-cover ${isActive ? 'block' : 'hidden'}`}
            />
            
            {!isActive && (
              <div className="flex flex-col items-center justify-center w-full h-full p-6 text-center z-10">
                <CameraIcon className="w-16 h-16 text-canada-red mb-4 animate-pulse" />
                <p className="text-gray-700 mb-6">Tap to activate camera and check if your product is Canadian, eh?</p>
                <div className="w-full">
                  <Button 
                    onClick={() => startCamera()}
                    className="bg-canada-red hover:bg-canada-red/90 text-white mb-4 px-6 py-3 w-full cursor-pointer z-20"
                    size="lg"
                    type="button"
                  >
                    Start Camera
                  </Button>
                  
                  <label 
                    className="flex items-center justify-center space-x-2 cursor-pointer text-sm text-gray-600 hover:text-canada-red transition-colors p-2 w-full z-20"
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="camera-file-upload"
                    />
                    <Image className="w-4 h-4" />
                    <span className="underline">Upload image instead</span>
                  </label>
                </div>
              </div>
            )}
            
            {/* Camera switch button (visible only when camera is active and on mobile) */}
            {isActive && isMobile && (
              <Button
                onClick={() => switchCamera()}
                className="absolute top-4 right-4 bg-black/30 backdrop-blur-sm hover:bg-black/50 rounded-full p-2 cursor-pointer z-20"
                type="button"
                title="Switch Camera"
              >
                <RefreshCcw className="h-5 w-5 text-white" />
              </Button>
            )}
          </>
        )}
      </Card>
      
      {/* Hidden canvas for image capture */}
      <canvas ref={canvasRef} className="hidden" />
      
      {isActive && !capturedImage && (
        <div className="flex space-x-4">
          <Button
            onClick={() => captureImage()}
            className="bg-canada-red hover:bg-canada-red/90 text-white px-8 py-6 rounded-full cursor-pointer z-20"
            type="button"
          >
            <CameraIcon className="h-6 w-6" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default CameraComponent;
