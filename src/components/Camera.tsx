
import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Camera, X, Image, AlertCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";

interface CameraComponentProps {
  onImageCapture: (imageDataUrl: string) => void;
}

const CameraComponent: React.FC<CameraComponentProps> = ({ onImageCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    console.log('CameraComponent mounted');
    // Check if we're on mobile
    setIsMobile(window.matchMedia("(max-width: 768px)").matches);
    
    // Clean up function to stop the stream when component unmounts
    return () => {
      if (stream) {
        console.log('Stopping camera stream on component unmount');
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const startCamera = useCallback(async () => {
    console.log('Starting camera...');
    try {
      setError(null);
      const constraints = {
        video: {
          facingMode: isMobile ? "environment" : "user",
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      };
      
      console.log('Camera constraints:', JSON.stringify(constraints));
      console.log('Requesting camera access with constraints:', constraints);
      
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      console.log('Camera access granted!', mediaStream);
      setStream(mediaStream);
      
      if (videoRef.current) {
        console.log('Setting video source object');
        videoRef.current.srcObject = mediaStream;
        setIsActive(true);
      } else {
        console.error('Video ref is null, cannot set srcObject');
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError(`Unable to access camera: ${err.message || 'Unknown error'}`);
      toast({
        title: "Camera Error",
        description: "Unable to access camera. Please check your permissions.",
        variant: "destructive",
      });
    }
  }, [isMobile, toast]);

  const stopCamera = useCallback(() => {
    console.log('Stopping camera...');
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsActive(false);
  }, [stream]);

  const captureImage = useCallback(() => {
    console.log('Capturing image...');
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw the video frame on the canvas
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert to data URL and pass to parent
        const imageDataUrl = canvas.toDataURL('image/jpeg');
        console.log('Image captured successfully');
        setCapturedImage(imageDataUrl);
        onImageCapture(imageDataUrl);
        
        // Animation and feedback
        toast({
          title: "Image captured!",
          description: "Analyzing your product...",
        });
      } else {
        console.error('Could not get canvas context');
      }
    } else {
      console.error('Video or canvas ref is null');
      if (!videoRef.current) console.error('Video ref is null');
      if (!canvasRef.current) console.error('Canvas ref is null');
    }
  }, [onImageCapture, toast]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('File upload triggered');
    const file = event.target.files?.[0];
    if (file) {
      console.log('File selected:', file.name, file.type, file.size);
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageDataUrl = e.target?.result as string;
        console.log('File read complete');
        setCapturedImage(imageDataUrl);
        onImageCapture(imageDataUrl);
        
        toast({
          title: "Image uploaded!",
          description: "Analyzing your product...",
        });
      };
      reader.onerror = (e) => {
        console.error('Error reading file:', e);
      };
      reader.readAsDataURL(file);
    }
  };

  const resetCamera = () => {
    console.log('Resetting camera...');
    setCapturedImage(null);
    if (!isActive) {
      startCamera();
    }
  };

  // Debug check for MediaDevices API
  useEffect(() => {
    if (navigator.mediaDevices) {
      console.log('MediaDevices API is available');
    } else {
      console.error('MediaDevices API is not available in this browser');
      setError('Your browser does not support camera access');
    }
  }, []);

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto">
      <Card className="glass-card relative overflow-hidden w-full aspect-[3/4] mb-4">
        <div className="absolute inset-0 maple-leaf-pattern opacity-10"></div>
        
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="w-12 h-12 text-canada-red mb-4" />
            <p className="text-gray-700 mb-4">{error}</p>
            <Button onClick={startCamera} className="bg-canada-red hover:bg-canada-red/90 text-white">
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
              onClick={resetCamera}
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
                className="w-full h-full object-cover"
                onCanPlay={() => console.log('Video can play now!')}
                onError={(e) => console.error('Video error:', e)}
              />
            ) : (
              <div className="flex flex-col items-center justify-center w-full h-full p-6 text-center">
                <Camera className="w-16 h-16 text-canada-red mb-4 animate-pulse" />
                <p className="text-gray-700 mb-6">Tap to activate camera and check if your product is Canadian, eh?</p>
                <Button onClick={startCamera} className="bg-canada-red hover:bg-canada-red/90 text-white mb-4">
                  Start Camera
                </Button>
                <label className="flex items-center justify-center space-x-2 cursor-pointer text-sm text-gray-600 hover:text-canada-red transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Image className="w-4 h-4" />
                  <span>Upload image instead</span>
                </label>
              </div>
            )}
          </>
        )}
      </Card>
      
      <canvas ref={canvasRef} className="hidden" />
      
      {isActive && !capturedImage && (
        <div className="flex space-x-4">
          <Button
            onClick={captureImage}
            className="bg-canada-red hover:bg-canada-red/90 text-white px-8 py-6 rounded-full"
          >
            <Camera className="h-6 w-6" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default CameraComponent;
