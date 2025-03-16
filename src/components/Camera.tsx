
import React, { useEffect, useState } from 'react';
import { Camera as CameraIcon, X, Image, AlertCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import useCamera from "@/hooks/camera/useCamera";

interface CameraComponentProps {
  onImageCapture: (imageDataUrl: string) => void;
}

const CameraComponent: React.FC<CameraComponentProps> = ({ onImageCapture }) => {
  const [isInitialized, setIsInitialized] = useState(false);
  
  const {
    videoRef,
    canvasRef,
    isActive,
    capturedImage,
    error,
    browserSupport,
    startCamera,
    captureImage,
    handleFileUpload,
    resetCamera
  } = useCamera({ 
    onImageCapture, 
    debug: true // Enable debug mode for verbose logging
  });

  // Mark as initialized after videoRef is set and component is mounted
  useEffect(() => {
    const checkVideoRef = () => {
      const isVideoRefAvailable = !!videoRef.current;
      console.log('Camera component initialized, video ref:', 
        isVideoRefAvailable ? 'Available ✅' : 'Not available ❌');
      
      // Only set as initialized when videoRef is available
      if (isVideoRefAvailable && !isInitialized) {
        setIsInitialized(true);
      }
    };
    
    // Check immediately
    checkVideoRef();
    
    // Also check on next animation frame to ensure DOM is fully rendered
    requestAnimationFrame(() => {
      checkVideoRef();
    });
  }, [videoRef, isInitialized]);
  
  useEffect(() => {
    console.log('Camera component state:', {
      isActive,
      capturedImage: capturedImage ? 'Image captured' : null,
      error,
      browserSupport,
      videoRef: videoRef.current ? 'Available' : 'Not available',
      isInitialized
    });
  }, [isActive, capturedImage, error, browserSupport, videoRef, isInitialized]);

  const handleStartCamera = () => {
    console.log('Start camera button clicked - timestamp:', new Date().toISOString());
    console.log('Video ref before start:', videoRef.current ? 'Available ✅' : 'Not available ❌');
    
    if (!videoRef.current) {
      console.error('Video element not available when trying to start camera');
      return;
    }
    
    startCamera();
  };

  const handleCaptureImage = () => {
    console.log('Capture image button clicked - timestamp:', new Date().toISOString());
    captureImage();
  };

  const handleResetCamera = () => {
    console.log('Reset camera button clicked - timestamp:', new Date().toISOString());
    resetCamera();
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('File input change detected - timestamp:', new Date().toISOString());
    handleFileUpload(event);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto">
      <Card className="glass-card relative overflow-hidden w-full aspect-[3/4] mb-4">
        <div className="absolute inset-0 maple-leaf-pattern opacity-10"></div>
        
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="w-12 h-12 text-canada-red mb-4" />
            <p className="text-gray-700 mb-4">{error}</p>
            <Button 
              onClick={handleStartCamera} 
              className="bg-canada-red hover:bg-canada-red/90 text-white mb-2"
              disabled={!isInitialized || !videoRef.current}
            >
              Try Again
            </Button>
            <div className="text-xs text-gray-500 mt-2">
              <p>Camera Support: {browserSupport.mediaDevices ? '✅' : '❌'} API / {browserSupport.getUserMedia ? '✅' : '❌'} Access</p>
              <p>Video Element: {isInitialized ? (videoRef.current ? '✅ Ready' : '❌ Not found') : '⏳ Initializing'}</p>
            </div>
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
              onClick={handleResetCamera}
              className="absolute top-4 right-4 bg-black/30 backdrop-blur-sm hover:bg-black/50 rounded-full p-2"
            >
              <X className="h-5 w-5 text-white" />
            </Button>
          </div>
        ) : (
          <>
            {isActive ? (
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline
                muted
                className="w-full h-full object-cover"
                onCanPlay={() => console.log('Video can now play - timestamp:', new Date().toISOString())}
                onLoadedMetadata={() => console.log('Video metadata loaded - timestamp:', new Date().toISOString())}
                onError={(e) => {
                  console.error('Video element error - timestamp:', new Date().toISOString());
                  const errorCode = e.currentTarget?.error?.code || 'unknown';
                  const errorMessage = e.currentTarget?.error?.message || 'Unknown video error';
                  console.error(`Video error code: ${errorCode}, message: ${errorMessage}`);
                }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center w-full h-full p-6 text-center">
                <CameraIcon className="w-16 h-16 text-canada-red mb-4 animate-pulse" />
                <p className="text-gray-700 mb-6">Tap to activate camera and check if your product is Canadian, eh?</p>
                <div className="w-full">
                  <Button 
                    onClick={handleStartCamera} 
                    className="bg-canada-red hover:bg-canada-red/90 text-white mb-4 px-6 py-3 w-full"
                    size="lg"
                    disabled={!isInitialized || !videoRef.current}
                  >
                    Start Camera
                  </Button>
                  
                  <div className="text-xs text-amber-600 mb-3">
                    {!isInitialized && "Initializing camera components..."}
                    {isInitialized && !videoRef.current && "Video element not available. Please refresh the page."}
                  </div>
                  
                  <label className="flex items-center justify-center space-x-2 cursor-pointer text-sm text-gray-600 hover:text-canada-red transition-colors p-2 w-full">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileInputChange}
                      className="hidden"
                      id="camera-file-upload"
                    />
                    <Image className="w-4 h-4" />
                    <span className="underline">Upload image instead</span>
                  </label>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
      
      {/* This canvas element is used for capturing the image */}
      <canvas ref={canvasRef} className="hidden" />
      
      {isActive && !capturedImage && (
        <div className="flex space-x-4">
          <Button
            onClick={handleCaptureImage}
            className="bg-canada-red hover:bg-canada-red/90 text-white px-8 py-6 rounded-full"
          >
            <CameraIcon className="h-6 w-6" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default CameraComponent;
