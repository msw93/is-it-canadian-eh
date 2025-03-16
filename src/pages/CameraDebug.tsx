
import React, { useRef, useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Camera } from "lucide-react";
import { Link } from 'react-router-dom';

const CameraDebug: React.FC = () => {
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permissionState, setPermissionState] = useState<string>("unknown");
  const videoRef = useRef<HTMLVideoElement>(null);
  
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
    
    // Clean up on unmount
    return () => {
      stopCamera();
    };
  }, []);
  
  const startCamera = async () => {
    try {
      console.log('Starting camera...');
      setError(null);
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true,
        audio: false
      });

      console.log('Stream obtained, tracks:', stream.getVideoTracks().length);
      
      if (videoRef.current) {
        console.log('Setting video srcObject');
        videoRef.current.srcObject = stream;
        setIsStreaming(true);
      } else {
        console.error('Video element not available');
        setError('Video element not available');
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError(`Error: ${err instanceof Error ? err.message : String(err)}`);
    }
  };
  
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsStreaming(false);
      console.log('Camera stopped');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold mb-2">Camera Debug</h1>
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
        </div>
        
        <div className="border rounded-lg overflow-hidden bg-white shadow-sm aspect-video mb-4 relative">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          
          {!isStreaming && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 bg-opacity-70 text-white">
              {error ? (
                <p className="text-red-400 p-4 text-center">{error}</p>
              ) : (
                <p>Click button below to start webcam</p>
              )}
            </div>
          )}
        </div>
        
        <div className="flex justify-center space-x-4">
          {!isStreaming ? (
            <Button 
              onClick={startCamera}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8"
            >
              <Camera className="mr-2 h-5 w-5" />
              Start Camera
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
          <p>mediaDevices API: {browserSupport.mediaDevices ? 'Available' : 'Not Available'}</p>
          <p>getUserMedia API: {browserSupport.getUserMedia ? 'Available' : 'Not Available'}</p>
          <p>Camera permission: {permissionState}</p>
        </div>
      </div>
    </div>
  );
};

export default CameraDebug;
