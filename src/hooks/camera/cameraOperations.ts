
import { useCallback } from "react";
import { useToast } from "@/components/ui/use-toast";

interface CameraOperationsProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  setIsActive: React.Dispatch<React.SetStateAction<boolean>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  setVideoWidth: React.Dispatch<React.SetStateAction<number>>;
  setVideoHeight: React.Dispatch<React.SetStateAction<number>>;
  browserSupport: { mediaDevices: boolean; getUserMedia: boolean };
  debug?: boolean;
}

export const useCameraOperations = ({
  videoRef,
  setIsActive,
  setError,
  setVideoWidth,
  setVideoHeight,
  browserSupport,
  debug
}: CameraOperationsProps) => {
  const { toast } = useToast();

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
  }, [toast, browserSupport, debug, videoRef, setIsActive, setError, setVideoWidth, setVideoHeight]);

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
  }, [debug, videoRef, setIsActive]);

  return {
    startCamera,
    stopCamera
  };
};
