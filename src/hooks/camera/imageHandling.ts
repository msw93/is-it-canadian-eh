
import { useCallback } from "react";
import { useToast } from "@/components/ui/use-toast";

interface ImageHandlingProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  isActive: boolean;
  videoWidth: number;
  videoHeight: number;
  onImageCapture: (imageDataUrl: string) => void;
  setCapturedImage: React.Dispatch<React.SetStateAction<string | null>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  stopCamera: () => void;
  debug?: boolean;
}

export const useImageHandling = ({
  videoRef,
  canvasRef,
  isActive,
  videoWidth,
  videoHeight,
  onImageCapture,
  setCapturedImage,
  setError,
  stopCamera,
  debug
}: ImageHandlingProps) => {
  const { toast } = useToast();
  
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
  }, [videoRef, canvasRef, isActive, videoWidth, videoHeight, onImageCapture, stopCamera, setCapturedImage, setError, toast, debug]);

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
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
  }, [debug, setCapturedImage, onImageCapture, toast]);

  const resetCamera = useCallback(() => {
    if (debug) console.log('resetCamera called');
    
    setCapturedImage(null);
    setError(null);
    
    if (debug) {
      console.log("Camera reset");
    }
  }, [debug, setCapturedImage, setError]);

  return {
    captureImage,
    handleFileUpload,
    resetCamera
  };
};
