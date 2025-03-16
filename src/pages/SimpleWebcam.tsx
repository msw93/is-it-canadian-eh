import React, { useEffect, useRef, useState } from 'react';

const SimpleWebcam: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startWebcam = async () => {
    try {
      console.log('Starting webcam...');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true,
        audio: false
      });

      console.log('Stream obtained:', stream);
      console.log('Video tracks:', stream.getVideoTracks().length);
      
      if (videoRef.current) {
        console.log('Setting video srcObject');
        videoRef.current.srcObject = stream;
        setIsStreaming(true);
      } else {
        console.error('Video element not available');
        setError('Video element not available');
      }
    } catch (err) {
      console.error('Error accessing webcam:', err);
      setError(`Error: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const stopWebcam = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsStreaming(false);
    }
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopWebcam();
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <h1 className="text-2xl font-bold mb-6">Simple Webcam</h1>
      
      <div className="w-full max-w-md aspect-video bg-black relative overflow-hidden rounded-lg mb-4">
        {/* Always keep video in the DOM */}
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline
          className="w-full h-full object-cover"
          onCanPlay={() => console.log('Video can now play')}
          onError={(e) => console.error('Video element error:', e)}
        />
        
        {!isStreaming && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-70 text-white">
            {error ? (
              <p className="text-red-400 p-4 text-center">{error}</p>
            ) : (
              <p>Click button below to start webcam</p>
            )}
          </div>
        )}
      </div>
      
      <div className="space-x-4">
        {!isStreaming ? (
          <button
            onClick={startWebcam}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
          >
            Start Webcam
          </button>
        ) : (
          <button
            onClick={stopWebcam}
            className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
          >
            Stop Webcam
          </button>
        )}
      </div>
      
      <div className="mt-6 text-sm text-gray-500">
        <p>Video element reference: {videoRef.current ? 'Available ✅' : 'Not available ❌'}</p>
        <p>Status: {isStreaming ? 'Streaming ✅' : 'Not streaming ❌'}</p>
      </div>
    </div>
  );
};

export default SimpleWebcam;
