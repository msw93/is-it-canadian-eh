import React, { useEffect } from 'react';
import { Camera as CameraIcon, X, Image as ImageIcon, AlertCircle, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import useCamera from '@/hooks/useCamera';
import { useIsMobile } from '@/hooks/use-mobile';
import { logger } from '@/lib/logger';

interface CameraComponentProps {
  onImageCapture: (imageDataUrl: string) => void;
}

const CameraComponent: React.FC<CameraComponentProps> = ({ onImageCapture }) => {
  const isMobile = useIsMobile();
  const {
    videoRef,
    canvasRef,
    isActive,
    error,
    capturedImage,
    startCamera,
    captureImage,
    handleFileUpload,
    resetCamera,
    switchCamera,
  } = useCamera({ onImageCapture, debug: true });

  useEffect(() => {
    logger.debug('Camera component mounted');
    return () => logger.debug('Camera component unmounted');
  }, []);

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto">
      <Card
        className="relative overflow-hidden w-full aspect-[3/4] mb-4"
        role="region"
        aria-label="Product camera viewfinder"
      >
        {/* Decorative maple-leaf pattern. aria-hidden so screen readers skip it. */}
        <div
          className="absolute inset-0 maple-leaf-pattern opacity-10 pointer-events-none"
          aria-hidden="true"
        />

        {error && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10"
            role="alert"
            aria-live="assertive"
          >
            <AlertCircle className="w-12 h-12 text-canada-red mb-4" aria-hidden="true" />
            <p className="text-gray-700 mb-4">{error}</p>
            <Button
              onClick={() => startCamera()}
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
              alt="Photo of the product you're checking"
              className="object-cover w-full h-full"
            />
            <Button
              onClick={() => resetCamera()}
              className="absolute top-4 right-4 bg-black/30 backdrop-blur-sm hover:bg-black/50 rounded-full p-2 cursor-pointer z-20"
              type="button"
              aria-label="Discard photo and retake"
            >
              <X className="h-5 w-5 text-white" aria-hidden="true" />
            </Button>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              aria-label="Live camera preview"
              className={`w-full h-full object-cover ${isActive ? 'block' : 'hidden'}`}
            />

            {!isActive && (
              <div className="flex flex-col items-center justify-center w-full h-full p-6 text-center z-10">
                <CameraIcon
                  className="w-16 h-16 text-canada-red mb-4 animate-pulse motion-reduce:animate-none"
                  aria-hidden="true"
                />
                <p id="camera-help" className="text-gray-700 mb-6">
                  Tap to activate camera and check if your product is Canadian, eh?
                </p>
                <div className="w-full">
                  <Button
                    onClick={() => startCamera()}
                    className="bg-canada-red hover:bg-canada-red/90 text-white mb-4 px-6 py-3 w-full cursor-pointer z-20"
                    size="lg"
                    type="button"
                    aria-describedby="camera-help"
                  >
                    Start Camera
                  </Button>

                  <label
                    htmlFor="camera-file-upload"
                    className="flex items-center justify-center space-x-2 cursor-pointer text-sm text-gray-600 hover:text-canada-red focus-within:text-canada-red focus-within:ring-2 focus-within:ring-canada-red/40 rounded transition-colors p-2 w-full z-20"
                  >
                    <input
                      id="camera-file-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                    <ImageIcon className="w-4 h-4" aria-hidden="true" />
                    <span className="underline">Upload image instead</span>
                  </label>
                </div>
              </div>
            )}

            {isActive && isMobile && (
              <Button
                onClick={() => switchCamera()}
                className="absolute top-4 right-4 bg-black/30 backdrop-blur-sm hover:bg-black/50 rounded-full p-2 cursor-pointer z-20"
                type="button"
                aria-label="Switch between front and back camera"
              >
                <RefreshCcw className="h-5 w-5 text-white" aria-hidden="true" />
              </Button>
            )}
          </>
        )}
      </Card>

      {/* Hidden canvas — never user-facing, just a buffer for image capture. */}
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {isActive && !capturedImage && (
        <div className="flex space-x-4">
          <Button
            onClick={() => captureImage()}
            className="bg-canada-red hover:bg-canada-red/90 text-white px-8 py-6 rounded-full cursor-pointer z-20"
            type="button"
            aria-label="Capture photo"
          >
            <CameraIcon className="h-6 w-6" aria-hidden="true" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default CameraComponent;
