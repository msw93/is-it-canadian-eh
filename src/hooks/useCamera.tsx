
import { useState, useRef, useCallback, useEffect } from 'react';
import { useToast } from "@/components/ui/use-toast";

interface UseCameraProps {
  onImageCapture: (imageDataUrl: string) => void;
  debug?: boolean; // Added debug option
}

interface BrowserSupport {
  mediaDevices: boolean;
  getUserMedia: boolean;
}

interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  capturedImage: string | null;
  isActive: boolean;
  error: string | null;
  browserSupport: BrowserSupport;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  captureImage: () => void;
  handleFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  resetCamera: () => void; // Added reset function
}

const useCamera = ({ onImageCapture, debug = false }: UseCameraProps): UseCameraReturn => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [videoWidth, setVideoWidth] = useState(0);
  const [videoHeight, setVideoHeight] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  
  // Check browser support for camera
  const browserSupport = {
    mediaDevices: !!navigator.mediaDevices,
    getUserMedia: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
  };
  
  useEffect(() => {
    if (debug) {
      console.log('Camera hook initialized with browser support:', browserSupport);
      console.log('User agent:', navigator.userAgent);
    }
  }, [debug, browserSupport]);
  
  const startCamera = useCallback(async () => {
    try {
      if (debug) {
        console.log('startCamera called');
        console.log('Browser support:', browserSupport);
      }
      
      if (!browserSupport.mediaDevices || !browserSupport.getUserMedia) {
        throw new Error("Your browser doesn't support camera access");
      }
      
      setError(null);
      
      if (debug) console.log('Requesting camera access...');
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      
      if (debug) console.log('Camera access granted, stream:', stream.id);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsActive(true);
        
        // Get video dimensions
        const track = stream.getVideoTracks()[0];
        const settings = track.getSettings();
        setVideoWidth(settings.width || 0);
        setVideoHeight(settings.height || 0);
        
        if (debug) {
          console.log("Camera started with dimensions:", settings.width, "x", settings.height);
          console.log("Camera track settings:", settings);
        }
      } else {
        if (debug) console.error('Video reference not available');
        throw new Error('Video reference not available');
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      const errorMessage = err instanceof Error ? err.message : "Camera access failed";
      setError(errorMessage);
      
      if (debug) {
        console.error('Detailed camera error:', err);
        
        if (err instanceof DOMException) {
          console.error('DOMException code:', err.code, 'name:', err.name);
        }
      }
      
      toast({
        title: "Camera Error",
        description: errorMessage,
        variant: "destructive"
      });
    }
  }, [toast, browserSupport, debug]);
  
  const stopCamera = useCallback(() => {
    if (debug) console.log('stopCamera called');
    
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => {
        if (debug) console.log(`Stopping track: ${track.kind}`);
        track.stop();
      });
      videoRef.current.srcObject = null;
      setIsActive(false);
      
      if (debug) {
        console.log("Camera stopped");
      }
    } else {
      if (debug) console.log('No active camera to stop');
    }
  }, [debug, videoRef]);
  
  const resetCamera = useCallback(() => {
    if (debug) console.log('resetCamera called');
    
    setCapturedImage(null);
    setError(null);
    
    if (debug) {
      console.log("Camera reset");
    }
  }, [debug]);
  
  useEffect(() => {
    return () => {
      if (debug) console.log('Camera hook cleanup');
      stopCamera();
    };
  }, [stopCamera, debug]);
  
  const captureImage = useCallback(() => {
    if (debug) console.log('captureImage called');
    
    if (!videoRef.current || !isActive) {
      if (debug) console.error('No video or camera not active');
      return;
    }
    
    try {
      if (!canvasRef.current) {
        throw new Error("Canvas reference not available");
      }
      
      const canvas = canvasRef.current;
      canvas.width = videoWidth;
      canvas.height = videoHeight;
      
      if (debug) console.log(`Setting canvas dimensions to ${videoWidth}x${videoHeight}`);
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error("Could not get canvas context");
      }
      
      ctx.drawImage(videoRef.current, 0, 0, videoWidth, videoHeight);
      
      // Convert to data URL
      const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      if (debug) console.log(`Image captured, data URL length: ${imageDataUrl.length}`);
      
      setCapturedImage(imageDataUrl);
      onImageCapture(imageDataUrl);
      stopCamera();
      
      if (debug) {
        console.log("Image captured with dimensions:", videoWidth, "x", videoHeight);
      }
    } catch (err) {
      console.error('Error capturing image:', err);
      setError(err instanceof Error ? err.message : "Image capture failed");
      toast({
        title: "Error",
        description: "Could not capture image",
        variant: "destructive"
      });
    }
  }, [videoRef, canvasRef, isActive, videoWidth, videoHeight, onImageCapture, stopCamera, toast, debug]);
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (debug) console.log('handleFileUpload called');
    
    const file = event.target.files?.[0];
    if (!file) {
      if (debug) console.log('No file selected');
      return;
    }
    
    if (debug) console.log(`File selected: ${file.name}, type: ${file.type}, size: ${file.size} bytes`);
    
    if (!file.type.startsWith('image/')) {
      if (debug) console.error('Invalid file type:', file.type);
      toast({
        title: "Error",
        description: "Please select an image file",
        variant: "destructive"
      });
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageDataUrl = e.target?.result as string;
      if (debug) console.log(`File read complete, data URL length: ${imageDataUrl.length}`);
      
      setCapturedImage(imageDataUrl);
      onImageCapture(imageDataUrl);
      
      if (debug) {
        console.log("Image uploaded:", file.name, file.type, file.size);
      }
    };
    reader.onerror = (e) => {
      if (debug) console.error('File reader error:', e);
      toast({
        title: "Error",
        description: "Could not read the selected file",
        variant: "destructive"
      });
    };
    
    if (debug) console.log('Starting to read file...');
    reader.readAsDataURL(file);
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
    resetCamera
  };
};

export default useCamera;
