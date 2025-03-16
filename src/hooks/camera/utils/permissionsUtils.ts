
/**
 * Utility functions for handling camera permissions
 */

/**
 * Check the current camera permission status
 * @returns Promise with the current permission state
 */
export const checkCameraPermissionStatus = async (): Promise<PermissionState | string> => {
  try {
    const permissionStatus = await navigator.permissions.query({ name: 'camera' as PermissionName });
    return permissionStatus.state;
  } catch (err) {
    console.error('Error checking camera permissions:', err);
    return 'error';
  }
};

/**
 * Enumerate available video devices
 * @param debug Whether to log debug information
 * @returns Promise with array of video input devices
 */
export const getAvailableVideoDevices = async (debug = false): Promise<MediaDeviceInfo[]> => {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoDevices = devices.filter(device => device.kind === 'videoinput');
    
    if (debug) {
      console.log('Available video devices:', videoDevices.length);
      videoDevices.forEach((device, i) => {
        console.log(`Video device ${i}:`, {
          deviceId: device.deviceId ? (device.deviceId.length > 8 ? device.deviceId.substring(0, 8) + '...' : device.deviceId) : 'none',
          groupId: device.groupId ? (device.groupId.length > 8 ? device.groupId.substring(0, 8) + '...' : device.groupId) : 'none',
          kind: device.kind,
          label: device.label || 'No label (no permission)'
        });
      });
    }
    
    return videoDevices;
  } catch (err) {
    console.error('Error enumerating media devices:', err);
    return [];
  }
};
