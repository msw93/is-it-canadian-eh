import { logger } from '@/lib/logger';

export const getCameraConstraints = (
  facingMode: 'environment' | 'user' = 'environment'
): MediaStreamConstraints => ({
  video: {
    facingMode,
    width: { ideal: 1280 },
    height: { ideal: 720 },
  },
});

export const hasMultipleCameras = async (): Promise<boolean> => {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter((d) => d.kind === 'videoinput').length > 1;
  } catch (err) {
    logger.error('enumerateDevices failed:', err);
    return false;
  }
};

export const isMobileDevice = (): boolean =>
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
