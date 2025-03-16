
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
  
  const startCamera = useCallback(async () => {
    try {
      if (!browserSupport.mediaDevices || !browserSupport.getUserMedia) {
        throw new Error("Your browser doesn't support camera access");
      }
      
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      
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
        }
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError(err instanceof Error ? err.message : "Camera access failed");
      toast({
        title: "Error",
        description: "Could not access the camera. Please check your permissions.",
        variant: "destructive"
      });
    }
  }, [toast, browserSupport, debug]);
  
  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsActive(false);
      
      if (debug) {
        console.log("Camera stopped");
      }
    }
  }, [debug]);
  
  const resetCamera = useCallback(() => {
    setCapturedImage(null);
    setError(null);
    
    if (debug) {
      console.log("Camera reset");
    }
  }, [debug]);
  
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);
  
  const captureImage = useCallback(() => {
    if (!videoRef.current || !isActive) return;
    
    try {
      if (!canvasRef.current) {
        throw new Error("Canvas reference not available");
      }
      
      const canvas = canvasRef.current;
      canvas.width = videoWidth;
      canvas.height = videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error("Could not get canvas context");
      }
      
      ctx.drawImage(videoRef.current, 0, 0, videoWidth, videoHeight);
      
      // Convert to data URL
      const imageDataUrl = canvas.toDataURL('image/jpeg');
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
    const file = event.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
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
      setCapturedImage(imageDataUrl);
      onImageCapture(imageDataUrl);
      
      if (debug) {
        console.log("Image uploaded:", file.name, file.type, file.size);
      }
    };
    reader.onerror = () => {
      toast({
        title: "Error",
        description: "Could not read the selected file",
        variant: "destructive"
      });
    };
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
