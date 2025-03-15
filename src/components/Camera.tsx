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
  const [browserSupport, setBrowserSupport] = useState<{
    getUserMedia: boolean;
    mediaDevices: boolean;
  }>({
    getUserMedia: false,
    mediaDevices: false
  });
  const { toast } = useToast();

  useEffect(() => {
    console.log('=========== CAMERA DEBUG ===========');
    console.log('CameraComponent mounted');
    
    const mobile = window.matchMedia("(max-width: 768px)").matches;
    setIsMobile(mobile);
    console.log('Device type:', mobile ? 'Mobile' : 'Desktop');
    
    const hasGetUserMedia = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    const hasMediaDevices = !!navigator.mediaDevices;
    
    setBrowserSupport({
      getUserMedia: hasGetUserMedia,
      mediaDevices: hasMediaDevices
    });
    
    console.log('Browser support:', {
      getUserMedia: hasGetUserMedia ? 'Yes' : 'No',
      mediaDevices: hasMediaDevices ? 'Yes' : 'No',
      userAgent: navigator.userAgent
    });

    if (!hasMediaDevices) {
      setError('Your browser does not support camera access (MediaDevices API missing)');
      console.error('MediaDevices API is not available in this browser');
    } else if (!hasGetUserMedia) {
      setError('Your browser does not support camera access (getUserMedia missing)');
      console.error('getUserMedia is not available in this browser');
    }
    
    return () => {
      if (stream) {
        console.log('Stopping camera stream on component unmount');
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = useCallback(async () => {
    console.log('Starting camera...');
    try {
      setError(null);
      
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API not supported in this browser');
      }
      
      const constraints = {
        video: {
          facingMode: isMobile ? "environment" : "user",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };
      
      console.log('Camera constraints:', JSON.stringify(constraints));
      
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      console.log('Available video devices:', videoDevices.map(d => ({
        deviceId: d.deviceId.substring(0, 5) + '...',
        label: d.label || 'Unnamed camera'
      })));
      
      console.log('Requesting camera access with constraints');
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      console.log('Camera access granted!', mediaStream.id);
      setStream(mediaStream);
      
      if (videoRef.current) {
        console.log('Setting video source object');
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          console.log('Video metadata loaded, dimensions:', {
            videoWidth: videoRef.current?.videoWidth,
            videoHeight: videoRef.current?.videoHeight
          });
        };
        setIsActive(true);
      } else {
        console.error('Video ref is null, cannot set srcObject');
        throw new Error('Video element not found');
      }
    } catch (err: any) {
      console.error('Error accessing camera:', err);
      let errorMessage = 'Unable to access camera';
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMessage = 'Camera permission denied. Please allow camera access in your browser settings.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMessage = 'No camera found on this device.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMessage = 'Camera is already in use by another application.';
      } else if (err.name === 'OverconstrainedError') {
        errorMessage = 'Camera constraints not satisfied. Try a different camera.';
      } else if (err.name === 'TypeError') {
        errorMessage = 'Invalid camera constraints provided.';
      }
      
      setError(`${errorMessage} (${err.name})`);
      toast({
        title: "Camera Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  }, [isMobile, toast]);

  const stopCamera = useCallback(() => {
    console.log('Stopping camera...');
    if (stream) {
      stream.getTracks().forEach(track => {
        console.log(`Stopping track: ${track.kind}`, track.label);
        track.stop();
      });
      setStream(null);
    }
    setIsActive(false);
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [stream]);

  const captureImage = useCallback(() => {
    console.log('Capturing image...');
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const imageDataUrl = canvas.toDataURL('image/jpeg');
        console.log('Image captured successfully');
        setCapturedImage(imageDataUrl);
        onImageCapture(imageDataUrl);
        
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

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto">
      <Card className="glass-card relative overflow-hidden w-full aspect-[3/4] mb-4">
        <div className="absolute inset-0 maple-leaf-pattern opacity-10"></div>
        
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="w-12 h-12 text-canada-red mb-4" />
            <p className="text-gray-700 mb-4">{error}</p>
            <Button onClick={startCamera} className="bg-canada-red hover:bg-canada-red/90 text-white mb-2">
              Try Again
            </Button>
            <div className="text-xs text-gray-500 mt-2">
              <p>Camera Support: {browserSupport.mediaDevices ? '✅' : '❌'} API / {browserSupport.getUserMedia ? '✅' : '❌'} Access</p>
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
                muted
                className="w-full h-full object-cover"
                onCanPlay={() => console.log('Video can now play')}
                onError={(e) => {
                  console.error('Video element error:', e);
                  const errorCode = e.currentTarget?.error?.code || 'unknown';
                  const errorMessage = e.currentTarget?.error?.message || 'Unknown video error';
                  console.error(`Video error code: ${errorCode}, message: ${errorMessage}`);
                  setError(`Video loading error: ${errorMessage}`);
                }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center w-full h-full p-6 text-center">
                <Camera className="w-16 h-16 text-canada-red mb-4 animate-pulse" />
                <p className="text-gray-700 mb-6">Tap to activate camera and check if your product is Canadian, eh?</p>
                <Button 
                  onClick={startCamera} 
                  className="bg-canada-red hover:bg-canada-red/90 text-white mb-4"
                >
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

