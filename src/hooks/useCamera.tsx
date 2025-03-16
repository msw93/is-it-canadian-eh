import { useState, useRef, useCallback, useEffect } from 'react';
import { useToast } from "@/components/ui/use-toast";

interface UseCameraProps {
  onImageCapture: (imageDataUrl: string) => void;
}

interface UseCameraReturn {
  cameraRef: React.RefObject<HTMLVideoElement>;
  capturedImage: string | null;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  captureImage: () => void;
  handleFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  streamActive: boolean;
  videoWidth: number;
  videoHeight: number;
}

const useCamera = ({ onImageCapture }: UseCameraProps): UseCameraReturn => {
  const cameraRef = useRef<HTMLVideoElement>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [streamActive, setStreamActive] = useState(false);
  const [videoWidth, setVideoWidth] = useState(0);
  const [videoHeight, setVideoHeight] = useState(0);
  const { toast } = useToast();
  
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (cameraRef.current) {
        cameraRef.current.srcObject = stream;
        setStreamActive(true);
        
        // Get video dimensions
        const track = stream.getVideoTracks()[0];
        const settings = track.getSettings();
        setVideoWidth(settings.width || 0);
        setVideoHeight(settings.height || 0);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast({
        title: "Error",
        description: "Could not access the camera. Please check your permissions.",
        variant: "destructive"
      });
    }
  }, [cameraRef, toast]);
  
  const stopCamera = useCallback(() => {
    if (cameraRef.current && cameraRef.current.srcObject) {
      const stream = cameraRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      cameraRef.current.srcObject = null;
      setStreamActive(false);
    }
  }, [cameraRef]);
  
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);
  
  const captureImage = useCallback(() => {
    if (!cameraRef.current || !streamActive) return;
    
    try {
      const canvas = document.createElement('canvas');
      canvas.width = videoWidth;
      canvas.height = videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        toast({
          title: "Error",
          description: "Could not get canvas context",
          variant: "destructive"
        });
        return;
      }
      
      ctx.drawImage(cameraRef.current, 0, 0, videoWidth, videoHeight);
      
      // Convert to data URL
      const imageDataUrl = canvas.toDataURL('image/jpeg');
      setCapturedImage(imageDataUrl);
      onImageCapture(imageDataUrl);
      stopCamera();
    } catch (error) {
      console.error('Error capturing image:', error);
      toast({
        title: "Error",
        description: "Could not capture image",
        variant: "destructive"
      });
    }
  }, [cameraRef, streamActive, videoWidth, videoHeight, onImageCapture, stopCamera, toast]);
  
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
    cameraRef,
    capturedImage,
    startCamera,
    stopCamera,
    captureImage,
    handleFileUpload,
    streamActive,
    videoWidth,
    videoHeight
  };
};

export default useCamera;
