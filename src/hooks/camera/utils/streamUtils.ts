/**
 * Utility functions for handling media streams
 */

/**
 * Get camera constraints for getUserMedia
 * @param facingMode The desired camera facing mode ('environment' or 'user')
 * @returns MediaStreamConstraints object
 */
export const getCameraConstraints = (facingMode: 'environment' | 'user' = 'environment'): MediaStreamConstraints => {
  return { 
    video: { 
      facingMode: facingMode,
      width: { ideal: 1280 },
      height: { ideal: 720 }
    } 
  };
};

/**
 * Log information about video tracks in a stream
 * @param stream The media stream to log
 */
export const logStreamInfo = (stream: MediaStream): void => {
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
};

/**
 * Get video dimensions from the first track in a stream
 * @param stream The media stream
 * @returns Object with width and height
 */
export const getStreamDimensions = (stream: MediaStream): {width: number, height: number} => {
  const track = stream.getVideoTracks()[0];
  const settings = track.getSettings();
  
  return {
    width: settings.width || 0,
    height: settings.height || 0
  };
};

/**
 * Stop all tracks in a media stream
 * @param stream The media stream to stop
 * @param debug Whether to log debug information
 */
export const stopMediaStream = (stream: MediaStream, debug = false): void => {
  stream.getTracks().forEach(track => {
    if (debug) console.log(`Stopping track: ${track.kind}`);
    track.stop();
  });
};

/**
 * Check if device has multiple cameras (front and back)
 * @returns Promise with boolean indicating if device has multiple cameras
 */
export const hasMultipleCameras = async (): Promise<boolean> => {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoDevices = devices.filter(device => device.kind === 'videoinput');
    return videoDevices.length > 1;
  } catch (err) {
    console.error('Error checking for multiple cameras:', err);
    return false;
  }
};

/**
 * Check if the device is likely a mobile device based on userAgent
 * @returns boolean indicating if device is mobile
 */
export const isMobileDevice = (): boolean => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};
