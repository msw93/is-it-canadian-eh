
import React, { useRef, useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Camera } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { Link } from 'react-router-dom';

const CameraDebug: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permissionState, setPermissionState] = useState<string>("unknown");
  const [isInitialized, setIsInitialized] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();
  
  // Check browser support
  const browserSupport = {
    mediaDevices: !!navigator.mediaDevices,
    getUserMedia: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
  };
  
  // Check camera permission status
  useEffect(() => {
    const checkPermissions = async () => {
      try {
        const result = await navigator.permissions.query({ name: 'camera' as PermissionName });
        setPermissionState(result.state);
        
        // Listen for permission changes
        result.addEventListener('change', () => {
          console.log('Camera permission changed to:', result.state);
          setPermissionState(result.state);
        });
      } catch (err) {
        console.log('Cannot query camera permissions:', err);
        setPermissionState("unsupported-query");
      }
    };
    
    checkPermissions();
  }, []);
  
  // Log browser environment info when component mounts
  useEffect(() => {
    console.log('---CAMERA DEBUG PAGE LOADED---');
    console.log('Time:', new Date().toISOString());
    console.log('Browser:', navigator.userAgent);
    console.log('Media Devices API:', browserSupport.mediaDevices ? '✅ Available' : '❌ Not Available');
    console.log('getUserMedia API:', browserSupport.getUserMedia ? '✅ Available' : '❌ Not Available');
    console.log('Screen Dimensions:', `${window.innerWidth}x${window.innerHeight}`);
    console.log('Device Pixel Ratio:', window.devicePixelRatio);
    
    // Enumerate all media devices
    if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
      navigator.mediaDevices.enumerateDevices()
        .then(devices => {
          const videoDevices = devices.filter(device => device.kind === 'videoinput');
          console.log('Available video input devices:', videoDevices.length);
          videoDevices.forEach((device, i) => {
            console.log(`Video device ${i}:`, {
              deviceId: device.deviceId ? (device.deviceId.substring(0, 8) + '...') : 'none',
              groupId: device.groupId ? (device.groupId.substring(0, 8) + '...') : 'none',
              kind: device.kind,
              label: device.label || 'No label (no permission)'
            });
          });
        })
        .catch(err => {
          console.error('Error enumerating devices:', err);
        });
    }

    // Create a hidden video element to ensure it's available
    const checkVideoElement = () => {
      if (videoRef.current) {
        console.log('Video element reference check: Available ✅');
        setIsInitialized(true);
      } else {
        console.log('Video element reference check: Not available ❌');
        // Try again on next animation frame
        requestAnimationFrame(checkVideoElement);
      }
    };
    
    // Check immediately and also after a short delay
    checkVideoElement();
    setTimeout(checkVideoElement, 500);
  }, []);
  
  const startCamera = async () => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] Start Camera button clicked`);
    
    try {
      if (!browserSupport.mediaDevices || !browserSupport.getUserMedia) {
        throw new Error("Your browser doesn't support camera access");
      }
      
      // Check if video element is available
      if (!isInitialized) {
        console.error(`[${timestamp}] Camera not fully initialized yet`);
        toast({
          title: "Camera Error",
          description: "Camera not fully initialized yet. Please wait a moment.",
          variant: "destructive"
        });
        return;
      }
      
      // Enhanced verification of video element
      if (!videoRef.current) {
        console.error(`[${timestamp}] Video element reference is not available`);
        setError("Video element reference is not available. Please refresh the page.");
        toast({
          title: "Camera Error",
          description: "Video element not available. Please refresh the page.",
          variant: "destructive"
        });
        return; // Exit early
      }
      
      console.log(`[${timestamp}] Video element verified:`, {
        element: videoRef.current ? 'Found' : 'Not Found',
        readyState: videoRef.current?.readyState,
        clientWidth: videoRef.current?.clientWidth,
        clientHeight: videoRef.current?.clientHeight
      });
      
      setError(null);
      console.log(`[${timestamp}] Requesting camera permission...`);
      
      // Log the constraints we're using
      const constraints = { 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      };
      
      console.log(`[${timestamp}] Using constraints:`, JSON.stringify(constraints, null, 2));
      
      // Check current permission state
      try {
        const permissionStatus = await navigator.permissions.query({ name: 'camera' as PermissionName });
        console.log(`[${timestamp}] Current permission state:`, permissionStatus.state);
      } catch (permErr) {
        console.log(`[${timestamp}] Can't query permission status:`, permErr);
      }
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      console.log(`[${timestamp}] Camera permission GRANTED!`);
      console.log(`[${timestamp}] Stream ID:`, stream.id);
      console.log(`[${timestamp}] Video tracks:`, stream.getVideoTracks().length);
      
      const videoTrack = stream.getVideoTracks()[0];
      console.log(`[${timestamp}] Video track details:`, {
        id: videoTrack.id,
        kind: videoTrack.kind,
        label: videoTrack.label,
        enabled: videoTrack.enabled
      });
      
      const settings = videoTrack.getSettings();
      console.log(`[${timestamp}] Video track settings:`, settings);
      
      const capabilities = videoTrack.getCapabilities();
      console.log(`[${timestamp}] Video track capabilities:`, capabilities);
      
      const constraints_applied = videoTrack.getConstraints();
      console.log(`[${timestamp}] Applied constraints:`, constraints_applied);
      
      // Double-check if videoRef is still available after getting stream
      if (!videoRef.current) {
        console.error(`[${timestamp}] Video element reference no longer available after getting stream`);
        
        // Make sure to clean up the stream
        stream.getTracks().forEach(track => {
          console.log(`[${timestamp}] Stopping track due to missing video element:`, track.kind);
          track.stop();
        });
        
        setError("Video element no longer available. Please refresh the page.");
        return;
      }
      
      // Now attach stream to video element
      videoRef.current.srcObject = stream;
      
      // Set isActive only when metadata is loaded
      videoRef.current.onloadedmetadata = () => {
        console.log(`[${timestamp}] Video metadata loaded - video element ready`);
        setIsActive(true);
        
        if (videoRef.current) {
          console.log(`[${timestamp}] Video dimensions after metadata loaded:`, 
            videoRef.current.videoWidth, 'x', videoRef.current.videoHeight);
        }
      };
      
      // Add error handler for video element
      videoRef.current.onerror = (e) => {
        console.error(`[${timestamp}] Video element error:`, e);
        setError("Video element encountered an error");
      };
      
      console.log(`[${timestamp}] Video element connected to stream`);
      
      toast({
        title: "Camera activated",
        description: `Stream ID: ${stream.id.substring(0, 8)}...`,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Camera access failed";
      console.error(`[${timestamp}] CAMERA ERROR:`, err);
      
      if (err instanceof DOMException) {
        console.error(`[${timestamp}] DOMException:`, {
          code: err.code,
          name: err.name,
          message: err.message
        });
      }
      
      setError(errorMessage);
      toast({
        title: "Camera Error",
        description: errorMessage,
        variant: "destructive"
      });
    }
  };
  
  const stopCamera = () => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] Stop Camera button clicked`);
    
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => {
        console.log(`[${timestamp}] Stopping track:`, track.kind);
        track.stop();
      });
      videoRef.current.srcObject = null;
      setIsActive(false);
      console.log(`[${timestamp}] Camera stopped`);
      
      toast({
        title: "Camera stopped",
        description: "Camera stream has been terminated",
      });
    } else {
      console.log(`[${timestamp}] No active camera to stop`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold mb-2">Camera Debug</h1>
          {/* Add link to simple webcam */}
          <Link to="/simple-webcam" className="text-blue-500 hover:underline block mb-4">
            Try Simple Webcam Instead
          </Link>
          <p className="text-sm text-gray-500">
            Browser support: {browserSupport.getUserMedia ? '✅' : '❌'} | 
            Permission: <span className={
              permissionState === "granted" ? "text-green-600" :
              permissionState === "denied" ? "text-red-600" : 
              "text-yellow-600"
            }>
              {permissionState}
            </span>
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Video Element: {isInitialized ? 
              (videoRef.current ? "✅ Ready" : "❌ Not available") : 
              "⏳ Initializing..."}
          </p>
        </div>
        
        <div className="border rounded-lg overflow-hidden bg-white shadow-sm aspect-[3/4] mb-4 relative">
          {/* Always have the video element in the DOM, but hidden when not active */}
          <div className={isActive ? "" : "hidden"}>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline
              muted
              className="w-full h-full object-cover"
              onCanPlay={() => console.log(`[${new Date().toISOString()}] Video can now play`)}
              onPlay={() => console.log(`[${new Date().toISOString()}] Video playback started`)}
              onError={(e) => {
                console.error(`[${new Date().toISOString()}] Video element error:`);
                const errorCode = e.currentTarget?.error?.code || 'unknown';
                const errorMessage = e.currentTarget?.error?.message || 'Unknown video error';
                console.error(`Video error code: ${errorCode}, message: ${errorMessage}`);
              }}
            />
          </div>
          
          {!isActive && (
            <div className="flex flex-col items-center justify-center h-full p-4 text-center">
              {/* Hidden video element for initialization */}
              <div className="hidden">
                <video ref={videoRef} muted playsInline />
              </div>
              
              <Camera className="w-16 h-16 text-gray-400 mb-4" />
              <p className="text-gray-600">Camera preview will appear here</p>
              {error && (
                <div className="mt-4 p-3 bg-red-50 text-red-800 rounded text-sm">
                  {error}
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="flex justify-center space-x-4">
          {!isActive ? (
            <Button 
              onClick={startCamera}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8"
              disabled={!isInitialized || !videoRef.current}
            >
              <Camera className="mr-2 h-5 w-5" />
              Start Camera
              {!isInitialized && " (Initializing...)"}
            </Button>
          ) : (
            <Button 
              onClick={stopCamera}
              size="lg"
              variant="destructive"
              className="px-8"
            >
              Stop Camera
            </Button>
          )}
        </div>
        
        <div className="mt-8 border rounded p-4 bg-white text-xs font-mono overflow-auto max-h-60">
          <p className="font-semibold mb-2">Browser Information:</p>
          <p>User Agent: {navigator.userAgent}</p>
          <p>Screen: {window.innerWidth}x{window.innerHeight} (DPR: {window.devicePixelRatio})</p>
          <p>mediaDevices API: {browserSupport.mediaDevices ? 'Available' : 'Not Available'}</p>
          <p>getUserMedia API: {browserSupport.getUserMedia ? 'Available' : 'Not Available'}</p>
          <p>Camera permission: {permissionState}</p>
          <p>Video element: {isInitialized ? (videoRef.current ? 'Available ✅' : 'Not available ❌') : 'Initializing...'}</p>
          <p className="font-semibold mt-3 mb-1">Camera Constraints Used:</p>
          <pre className="text-xs overflow-auto">
            {JSON.stringify({
              video: {
                facingMode: 'environment',
                width: { ideal: 1280 },
                height: { ideal: 720 }
              }
            }, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default CameraDebug;
