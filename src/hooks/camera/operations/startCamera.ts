
import { useCallback } from "react";
import { useToast } from "@/components/ui/use-toast";
import { getCameraConstraints, logStreamInfo, getStreamDimensions } from "../utils/streamUtils";
import { isVideoElementValid, logVideoElementDetails } from "../utils/videoElementUtils";
import { checkCameraPermissionStatus, getAvailableVideoDevices } from "../utils/permissionsUtils";

interface StartCameraProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  setIsActive: React.Dispatch<React.SetStateAction<boolean>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  setVideoWidth: React.Dispatch<React.SetStateAction<number>>;
  setVideoHeight: React.Dispatch<React.SetStateAction<number>>;
  browserSupport: { mediaDevices: boolean; getUserMedia: boolean };
  debug?: boolean;
  isInitialized?: boolean;
}

export const useStartCamera = ({
  videoRef,
  setIsActive,
  setError,
  setVideoWidth,
  setVideoHeight,
  browserSupport,
  debug = false,
  isInitialized = false
}: StartCameraProps) => {
  const { toast } = useToast();

  return useCallback(async () => {
    const timestamp = new Date().toISOString();
    try {
      if (debug) {
        console.log(`[${timestamp}] startCamera called`);
        console.log(`[${timestamp}] Browser support:`, browserSupport);
        console.log(`[${timestamp}] User agent:`, navigator.userAgent);
        console.log(`[${timestamp}] navigator.mediaDevices available:`, !!navigator.mediaDevices);
        console.log(`[${timestamp}] navigator.mediaDevices.getUserMedia available:`, !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia));
        console.log(`[${timestamp}] screen dimensions:`, window.innerWidth, 'x', window.innerHeight);
        console.log(`[${timestamp}] pixel ratio:`, window.devicePixelRatio);
        console.log(`[${timestamp}] videoRef current:`, !!videoRef.current);
        console.log(`[${timestamp}] isInitialized:`, isInitialized);
      }
      
      // Check browser support first
      if (!browserSupport.mediaDevices || !browserSupport.getUserMedia) {
        const errorMsg = "Your browser doesn't support camera access";
        if (debug) console.error(`[${timestamp}] ${errorMsg}`);
        setError(errorMsg);
        
        toast({
          title: "Browser Support Error",
          description: errorMsg,
          variant: "destructive"
        });
        
        return;
      }
      
      // Wait for video element to be available if not yet initialized
      if (!isInitialized || !videoRef.current) {
        const errorMsg = "Camera component not fully initialized yet. Please wait a moment and try again.";
        if (debug) console.error(`[${timestamp}] ${errorMsg}`);
        setError(errorMsg);
        
        toast({
          title: "Initialization Error",
          description: "Camera is still initializing. Please try again in a moment.",
          variant: "destructive"
        });
        
        return;
      }
      
      // Reset any previous errors
      setError(null);
      
      // Define the constraints we'll use for the camera
      const constraints = getCameraConstraints();
      
      if (debug) {
        console.log(`[${timestamp}] Requesting camera with constraints:`, JSON.stringify(constraints, null, 2));
        const permissionStatus = await checkCameraPermissionStatus();
        console.log(`[${timestamp}] Current permissions state:`, permissionStatus);
      }
      
      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (debug) {
        console.log(`[${timestamp}] Camera access granted, stream ID:`, stream.id);
        logStreamInfo(stream);
      }
      
      // Double-check if videoRef is still available
      if (!videoRef.current) {
        if (debug) console.error(`[${timestamp}] Video element no longer available after getting stream`);
        
        // Make sure to clean up the stream
        stream.getTracks().forEach(track => track.stop());
        setError("Video element reference no longer available");
        return;
      }
      
      // Log video element details
      if (debug) {
        console.log(`[${timestamp}] Video element before attaching stream:`);
        logVideoElementDetails(videoRef.current);
      }
      
      // Assign the stream to the video element
      videoRef.current.srcObject = stream;
      videoRef.current.style.display = 'block'; // Ensure video is visible
      
      // Handle metadata loaded event
      videoRef.current.onloadedmetadata = () => {
        if (debug) console.log(`[${timestamp}] Video metadata loaded - video element ready`);
        
        // Video is ready, update state
        setIsActive(true);
        
        if (videoRef.current) {
          // Get dimensions from stream settings
          const { width, height } = getStreamDimensions(stream);
          setVideoWidth(width || videoRef.current.videoWidth || 0);
          setVideoHeight(height || videoRef.current.videoHeight || 0);
          
          if (debug) {
            console.log(`[${timestamp}] Video dimensions:`, videoRef.current.videoWidth, "x", videoRef.current.videoHeight);
            logVideoElementDetails(videoRef.current);
          }
        }
      };
      
      // Handle errors
      videoRef.current.onerror = (e) => {
        if (debug) console.error(`[${timestamp}] Video element error:`, e);
        setError("Video element error occurred");
      };
      
      // Success notification
      toast({
        title: "Camera Active",
        description: "Camera is now ready to use.",
      });
      
    } catch (err) {
      console.error(`[${timestamp}] Error accessing camera:`, err);
      
      const errorMessage = err instanceof Error ? err.message : "Camera access failed";
      setError(errorMessage);
      
      if (debug) {
        console.error(`[${timestamp}] Detailed camera error:`, err);
        
        if (err instanceof DOMException) {
          console.error(`[${timestamp}] DOMException code:`, err.code, 'name:', err.name);
        }
        
        // Try to get more information about what might be failing
        checkCameraPermissionStatus()
          .then(permissionStatus => {
            console.log(`[${timestamp}] Camera permission status:`, permissionStatus);
          });
        
        // Try to enumerate devices to see if camera is detected
        getAvailableVideoDevices(true);
      }
      
      toast({
        title: "Camera Error",
        description: errorMessage,
        variant: "destructive"
      });
    }
  }, [toast, browserSupport, debug, videoRef, isInitialized, setIsActive, setError, setVideoWidth, setVideoHeight]);
};
