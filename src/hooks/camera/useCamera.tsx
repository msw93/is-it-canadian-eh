
import { useState, useRef, useEffect } from 'react';
import { UseCameraProps, UseCameraReturn } from './types';
import { getCameraConstraints, hasMultipleCameras, isMobileDevice } from './utils/streamUtils';
import { useToast } from "@/components/ui/use-toast";

const useCamera = ({ onImageCapture, debug = false }: UseCameraProps): UseCameraReturn => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();
  
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [hasMultipleVideoDevices, setHasMultipleVideoDevices] = useState(false);
  
  // Browser support check is simplified
  const browserSupport = {
    mediaDevices: !!navigator.mediaDevices,
    getUserMedia: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
  };
  
  // Check for multiple cameras on init
  useEffect(() => {
    const checkCameras = async () => {
      const multiple = await hasMultipleCameras();
      setHasMultipleVideoDevices(multiple);
      if (debug) console.log(`Device has ${multiple ? 'multiple' : 'single'} camera`);
    };
    
    if (browserSupport.mediaDevices) {
      checkCameras();
    }
  }, [browserSupport.mediaDevices, debug]);
  
  // Clean up when component unmounts
  useEffect(() => {
    return () => {
      if (debug) console.log('Camera hook cleanup on unmount');
      stopCamera();
    };
  }, [debug]);
  
  const startCamera = async () => {
    try {
      if (debug) console.log(`startCamera called with facingMode: ${facingMode}`);
      
      const stream = await navigator.mediaDevices.getUserMedia(getCameraConstraints(facingMode));
      
      if (debug) console.log('Stream obtained:', stream.id);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsActive(true);
        setError(null);
      } else {
        throw new Error('Video element not available');
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError(err instanceof Error ? err.message : 'Camera access failed');
      
      toast({
        title: "Camera Error",
        description: err instanceof Error ? err.message : 'Camera access failed',
        variant: "destructive"
      });
    }
  };
  
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsActive(false);
      
      if (debug) console.log('Camera stopped');
    }
  };
  
  const switchCamera = async () => {
    if (debug) console.log('Switching camera...');
    
    // Only proceed if device has multiple cameras or is a mobile device
    if (!hasMultipleVideoDevices && !isMobileDevice()) {
      if (debug) console.log('Cannot switch camera - no multiple cameras detected');
      toast({
        title: "Camera Switch Failed",
        description: "Your device doesn't appear to have multiple cameras",
        variant: "destructive"
      });
      return;
    }
    
    // Stop current camera
    stopCamera();
    
    // Toggle facing mode
    const newMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(newMode);
    
    if (debug) console.log(`Camera facing mode switched to: ${newMode}`);
    
    // Small delay to ensure camera is properly stopped before restarting
    setTimeout(async () => {
      try {
        // Start camera with new facing mode
        await startCamera();
        
        toast({
          title: "Camera Switched",
          description: newMode === 'user' ? "Using front camera" : "Using back camera",
        });
      } catch (err) {
        console.error('Error switching camera:', err);
        // If switching fails, try to restart with original mode
        setFacingMode(facingMode);
        startCamera();
      }
    }, 300);
  };
  
  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      
      setCapturedImage(imageDataUrl);
      onImageCapture(imageDataUrl);
      stopCamera();
      
      if (debug) console.log('Image captured');
    } catch (err) {
      console.error('Error capturing image:', err);
      setError(err instanceof Error ? err.message : 'Image capture failed');
    }
  };
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageDataUrl = e.target?.result as string;
      setCapturedImage(imageDataUrl);
      onImageCapture(imageDataUrl);
      
      if (debug) console.log('Image uploaded:', file.name);
    };
    reader.onerror = () => {
      setError('Could not read the selected file');
    };
    
    reader.readAsDataURL(file);
  };
  
  const resetCamera = () => {
    setCapturedImage(null);
    setError(null);
    
    if (debug) console.log('Camera reset');
  };
  
  return {
    videoRef,
    canvasRef,
    capturedImage,
    isActive,
    error,
    browserSupport,
    startCamera,
    stopCamera,
    captureImage,
    handleFileUpload,
    resetCamera,
    isInitialized: true,
    facingMode,
    switchCamera
  };
};

export default useCamera;
