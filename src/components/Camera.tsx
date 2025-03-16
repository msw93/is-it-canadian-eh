
import React, { useRef, useState, useEffect } from 'react';
import { Camera as CameraIcon, X, Image, AlertCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface CameraComponentProps {
  onImageCapture: (imageDataUrl: string) => void;
}

const CameraComponent: React.FC<CameraComponentProps> = ({ onImageCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Log component mount for debugging
  useEffect(() => {
    console.log('Camera component mounted');
    
    // Debug all event listeners
    document.addEventListener('click', (e) => {
      console.log('Document clicked:', e.target);
    }, { capture: true });
    
    return () => {
      console.log('Camera component unmounted');
      document.removeEventListener('click', () => {}, { capture: true });
    };
  }, []);

  const startCamera = async () => {
    try {
      console.log('Starting camera...');
      setError(null);
      
      // Using the same, simpler approach as the working debug camera
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true,
        audio: false
      });

      console.log('Stream obtained:', stream);
      
      if (videoRef.current) {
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

  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    try {
      console.log('Capturing image...');
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw the current video frame to the canvas
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert to data URL
      const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      console.log('Image captured successfully');
      
      // Update state and pass image to parent
      setCapturedImage(imageDataUrl);
      onImageCapture(imageDataUrl);
      
      // Stop the camera after capturing
      stopCamera();
    } catch (err) {
      console.error('Error capturing image:', err);
      setError(`Capture error: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    console.log('File selected:', file.name);
    
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageDataUrl = e.target?.result as string;
      setCapturedImage(imageDataUrl);
      onImageCapture(imageDataUrl);
      console.log('File uploaded successfully');
    };
    reader.onerror = () => {
      setError('Could not read the selected file');
    };
    
    reader.readAsDataURL(file);
  };

  const resetCamera = () => {
    console.log('Resetting camera');
    setCapturedImage(null);
    setError(null);
  };

  // Log mouse events for debugging
  const logMouseEvent = (event: React.MouseEvent, action: string, elementName: string) => {
    console.log(`Mouse ${action} on ${elementName}`, {
      target: event.currentTarget.tagName,
      x: event.clientX,
      y: event.clientY,
      timestamp: new Date().toISOString()
    });
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto">
      <Card className="relative overflow-hidden w-full aspect-[3/4] mb-4">
        {/* Pattern overlay - moved below interactive elements */}
        <div className="absolute inset-0 maple-leaf-pattern opacity-10 pointer-events-none"></div>
        
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10">
            <AlertCircle className="w-12 h-12 text-canada-red mb-4" />
            <p className="text-gray-700 mb-4">{error}</p>
            <Button 
              onClick={(e) => {
                logMouseEvent(e, 'click', 'Try Again button');
                startCamera();
              }}
              onMouseEnter={(e) => logMouseEvent(e, 'hover', 'Try Again button')}
              className="bg-canada-red hover:bg-canada-red/90 text-white mb-2 cursor-pointer z-20"
              type="button"
            >
              Try Again
            </Button>
          </div>
        )}
        
        {capturedImage ? (
          <div className="relative w-full h-full">
            <img 
              src={capturedImage} 
              alt="Captured" 
              className="object-cover w-full h-full" 
            />
            <Button 
              onClick={(e) => {
                logMouseEvent(e, 'click', 'Reset button');
                resetCamera();
              }}
              onMouseEnter={(e) => logMouseEvent(e, 'hover', 'Reset button')}
              className="absolute top-4 right-4 bg-black/30 backdrop-blur-sm hover:bg-black/50 rounded-full p-2 cursor-pointer z-20"
              type="button"
            >
              <X className="h-5 w-5 text-white" />
            </Button>
          </div>
        ) : (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline
              muted
              className={`w-full h-full object-cover ${isStreaming ? 'block' : 'hidden'}`}
            />
            
            {!isStreaming && (
              <div className="flex flex-col items-center justify-center w-full h-full p-6 text-center z-10">
                <CameraIcon className="w-16 h-16 text-canada-red mb-4 animate-pulse" />
                <p className="text-gray-700 mb-6">Tap to activate camera and check if your product is Canadian, eh?</p>
                <div className="w-full">
                  <Button 
                    onClick={(e) => {
                      console.log('Start Camera button clicked - direct log');
                      logMouseEvent(e, 'click', 'Start Camera button');
                      startCamera();
                    }}
                    onMouseEnter={(e) => logMouseEvent(e, 'hover', 'Start Camera button')}
                    className="bg-canada-red hover:bg-canada-red/90 text-white mb-4 px-6 py-3 w-full cursor-pointer z-20"
                    size="lg"
                    type="button"
                  >
                    Start Camera
                  </Button>
                  
                  <label 
                    className="flex items-center justify-center space-x-2 cursor-pointer text-sm text-gray-600 hover:text-canada-red transition-colors p-2 w-full z-20"
                    onMouseEnter={(e) => logMouseEvent(e as unknown as React.MouseEvent, 'hover', 'Upload image label')}
                    onClick={(e) => logMouseEvent(e as unknown as React.MouseEvent, 'click', 'Upload image label')}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="camera-file-upload"
                    />
                    <Image className="w-4 h-4" />
                    <span className="underline">Upload image instead</span>
                  </label>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
      
      {/* Hidden canvas for image capture */}
      <canvas ref={canvasRef} className="hidden" />
      
      {isStreaming && !capturedImage && (
        <div className="flex space-x-4">
          <Button
            onClick={(e) => {
              console.log('Capture button clicked - direct log');
              logMouseEvent(e, 'click', 'Capture button');
              captureImage();
            }}
            onMouseEnter={(e) => logMouseEvent(e, 'hover', 'Capture button')}
            className="bg-canada-red hover:bg-canada-red/90 text-white px-8 py-6 rounded-full cursor-pointer z-20"
            type="button"
          >
            <CameraIcon className="h-6 w-6" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default CameraComponent;
