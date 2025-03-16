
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
        console.log('User agent:', navigator.userAgent);
        console.log('navigator.mediaDevices available:', !!navigator.mediaDevices);
        console.log('navigator.mediaDevices.getUserMedia available:', !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia));
        console.log('screen dimensions:', window.innerWidth, 'x', window.innerHeight);
        console.log('pixel ratio:', window.devicePixelRatio);
      }
      
      if (!browserSupport.mediaDevices || !browserSupport.getUserMedia) {
        throw new Error("Your browser doesn't support camera access");
      }
      
      setError(null);
      
      // Define the constraints we'll use for the camera
      const constraints = { 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      };
      
      if (debug) {
        console.log('Requesting camera with constraints:', JSON.stringify(constraints, null, 2));
        console.log('Current permissions state:', await navigator.permissions.query({ name: 'camera' as PermissionName }).catch(e => `Error checking permissions: ${e}`));
      }
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (debug) {
        console.log('Camera access granted, stream ID:', stream.id);
        
        // Log information about each track
        const videoTracks = stream.getVideoTracks();
        console.log('Video tracks:', videoTracks.length);
        
        videoTracks.forEach((track, i) => {
          console.log(`Video track ${i}:`, {
            id: track.id,
            kind: track.kind,
            label: track.label,
            enabled: track.enabled,
            muted: track.muted,
            readyState: track.readyState,
            contentHint: track.contentHint
          });
          
          const capabilities = track.getCapabilities();
          console.log(`Track ${i} capabilities:`, capabilities);
          
          const settings = track.getSettings();
          console.log(`Track ${i} actual settings:`, settings);
          
          const constraints = track.getConstraints();
          console.log(`Track ${i} constraints:`, constraints);
        });
      }
      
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
          
          // Check if the video element is displayed correctly
          const videoEl = videoRef.current;
          console.log("Video element:", {
            offsetWidth: videoEl.offsetWidth,
            offsetHeight: videoEl.offsetHeight,
            clientWidth: videoEl.clientWidth, 
            clientHeight: videoEl.clientHeight,
            videoWidth: videoEl.videoWidth,
            videoHeight: videoEl.videoHeight
          });
          
          // Set up video element event listeners for debugging
          videoEl.addEventListener('loadedmetadata', () => {
            console.log('Video loadedmetadata event fired');
            console.log('Video dimensions after metadata:', videoEl.videoWidth, 'x', videoEl.videoHeight);
          });
          
          videoEl.addEventListener('resize', () => {
            console.log('Video resize event fired');
            console.log('Video dimensions after resize:', videoEl.videoWidth, 'x', videoEl.videoHeight);
          });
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
        
        // Try to get more information about what might be failing
        navigator.permissions.query({ name: 'camera' as PermissionName })
          .then(permissionStatus => {
            console.log('Camera permission status:', permissionStatus.state);
            console.log('Permission status details:', permissionStatus);
          })
          .catch(permErr => {
            console.error('Error checking camera permissions:', permErr);
          });
        
        // Try to enumerate devices to see if camera is detected
        navigator.mediaDevices.enumerateDevices()
          .then(devices => {
            const videoDevices = devices.filter(device => device.kind === 'videoinput');
            console.log('Available video devices:', videoDevices.length);
            videoDevices.forEach((device, i) => {
              console.log(`Video device ${i}:`, {
                deviceId: device.deviceId ? (device.deviceId.length > 8 ? device.deviceId.substring(0, 8) + '...' : device.deviceId) : 'none',
                groupId: device.groupId ? (device.groupId.length > 8 ? device.groupId.substring(0, 8) + '...' : device.groupId) : 'none',
                kind: device.kind,
                label: device.label || 'No label (no permission)'
              });
            });
          })
          .catch(enumErr => {
            console.error('Error enumerating media devices:', enumErr);
          });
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
