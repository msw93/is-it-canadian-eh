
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
    try {
      if (debug) {
        console.log('startCamera called');
        console.log('Browser support:', browserSupport);
        console.log('User agent:', navigator.userAgent);
        console.log('navigator.mediaDevices available:', !!navigator.mediaDevices);
        console.log('navigator.mediaDevices.getUserMedia available:', !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia));
        console.log('screen dimensions:', window.innerWidth, 'x', window.innerHeight);
        console.log('pixel ratio:', window.devicePixelRatio);
        console.log('videoRef current:', !!videoRef.current);
        console.log('isInitialized:', isInitialized);
      }
      
      // Verify initialization and video element availability
      if (!isInitialized) {
        const errorMsg = "Camera component not fully initialized yet. Please wait a moment.";
        if (debug) console.error(errorMsg);
        toast({
          title: "Initialization Error",
          description: errorMsg,
          variant: "destructive"
        });
        throw new Error(errorMsg);
      }
      
      // Perform an explicit check of videoRef before proceeding
      if (!videoRef.current) {
        const errorMsg = "Video element reference is not available. Please refresh the page.";
        if (debug) console.error(errorMsg);
        
        toast({
          title: "Camera Error",
          description: errorMsg,
          variant: "destructive"
        });
        
        throw new Error(errorMsg);
      }
      
      if (!browserSupport.mediaDevices || !browserSupport.getUserMedia) {
        throw new Error("Your browser doesn't support camera access");
      }
      
      setError(null);
      
      // Define the constraints we'll use for the camera
      const constraints = getCameraConstraints();
      
      if (debug) {
        console.log('Requesting camera with constraints:', JSON.stringify(constraints, null, 2));
        const permissionStatus = await checkCameraPermissionStatus();
        console.log('Current permissions state:', permissionStatus);
      }
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (debug) {
        console.log('Camera access granted, stream ID:', stream.id);
        // Log information about each track
        logStreamInfo(stream);
      }
      
      // Double-check if videoRef is still available (it could have changed during async operation)
      if (!videoRef.current) {
        if (debug) console.error('Video element reference no longer available after getting stream');
        
        // Make sure to clean up the stream
        stream.getTracks().forEach(track => track.stop());
        
        throw new Error("Video element reference no longer available");
      }
      
      // Ensure the video element is properly present in DOM
      if (debug) {
        isVideoElementValid(videoRef, true);
      }
      
      // Assign the stream to the video element
      videoRef.current.srcObject = stream;
      
      // Make sure onloadedmetadata handler is set before setting srcObject
      videoRef.current.onloadedmetadata = () => {
        if (debug) console.log('Video metadata loaded - video element ready');
        
        // Video is ready, update state
        setIsActive(true);
        
        // Get video dimensions
        if (videoRef.current) {
          const { width, height } = getStreamDimensions(stream);
          
          // Use settings from the track if available, otherwise fall back to video element
          setVideoWidth(width || videoRef.current.videoWidth || 0);
          setVideoHeight(height || videoRef.current.videoHeight || 0);
          
          if (debug) {
            console.log("Camera started with dimensions:", width, "x", height);
            console.log("Video element dimensions:", videoRef.current.videoWidth, "x", videoRef.current.videoHeight);
          }
        }
      };
      
      // Add error handler for video element
      videoRef.current.onerror = (e) => {
        if (debug) console.error('Video element error:', e);
        setError("Video element error occurred");
      };
      
      if (debug) {
        // Check if the video element is displayed correctly
        if (videoRef.current) {
          logVideoElementDetails(videoRef.current);
        }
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
        
        // Try to get more information about what might be failing
        checkCameraPermissionStatus()
          .then(permissionStatus => {
            console.log('Camera permission status:', permissionStatus);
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
