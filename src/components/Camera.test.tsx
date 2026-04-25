import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mocks = vi.hoisted(() => ({
  useCamera: vi.fn(),
  useIsMobile: vi.fn(),
}));

vi.mock('@/hooks/useCamera', () => ({ default: mocks.useCamera }));
vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: mocks.useIsMobile }));

import CameraComponent from './Camera';

const baseHookReturn = () => ({
  videoRef: { current: null },
  canvasRef: { current: null },
  isActive: false,
  error: null,
  capturedImage: null,
  startCamera: vi.fn(),
  stopCamera: vi.fn(),
  captureImage: vi.fn(),
  handleFileUpload: vi.fn(),
  resetCamera: vi.fn(),
  switchCamera: vi.fn(),
  browserSupport: { mediaDevices: true, getUserMedia: true },
  isInitialized: true,
  facingMode: 'environment' as const,
});

beforeEach(() => {
  mocks.useCamera.mockReset();
  mocks.useIsMobile.mockReset();
  mocks.useIsMobile.mockReturnValue(false);
});

describe('CameraComponent — initial state', () => {
  it('renders the start camera CTA and the upload-instead label', () => {
    mocks.useCamera.mockReturnValue(baseHookReturn());
    render(<CameraComponent onImageCapture={vi.fn()} />);

    expect(screen.getByRole('button', { name: /start camera/i })).toBeInTheDocument();
    expect(screen.getByText(/upload image instead/i)).toBeInTheDocument();
  });

  it('Start Camera button is described by the help text (a11y)', () => {
    mocks.useCamera.mockReturnValue(baseHookReturn());
    render(<CameraComponent onImageCapture={vi.fn()} />);

    const startBtn = screen.getByRole('button', { name: /start camera/i });
    expect(startBtn).toHaveAttribute('aria-describedby', 'camera-help');
    expect(document.getElementById('camera-help')).toHaveTextContent(/check if your product is canadian/i);
  });

  it('the file input is keyboard-reachable (sr-only, not display:none)', () => {
    mocks.useCamera.mockReturnValue(baseHookReturn());
    const { container } = render(<CameraComponent onImageCapture={vi.fn()} />);

    const input = container.querySelector('#camera-file-upload');
    expect(input).toBeInTheDocument();
    expect(input?.className).toContain('sr-only');
    expect(input?.className).not.toContain('hidden');
  });

  it('clicking Start Camera invokes startCamera()', async () => {
    const startCamera = vi.fn();
    mocks.useCamera.mockReturnValue({ ...baseHookReturn(), startCamera });
    render(<CameraComponent onImageCapture={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: /start camera/i }));
    expect(startCamera).toHaveBeenCalled();
  });
});

describe('CameraComponent — error state', () => {
  it('shows the error overlay with role=alert and a Try Again button', () => {
    mocks.useCamera.mockReturnValue({
      ...baseHookReturn(),
      error: 'Camera permission denied',
    });
    render(<CameraComponent onImageCapture={vi.fn()} />);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(/camera permission denied/i);
    expect(alert).toHaveAttribute('aria-live', 'assertive');
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });
});

describe('CameraComponent — active capture state', () => {
  it('shows a labelled capture button when the camera is active', () => {
    mocks.useCamera.mockReturnValue({ ...baseHookReturn(), isActive: true });
    render(<CameraComponent onImageCapture={vi.fn()} />);

    const captureBtn = screen.getByRole('button', { name: /capture photo/i });
    expect(captureBtn).toBeInTheDocument();
  });

  it('shows the camera-switch button only on mobile when active', () => {
    mocks.useIsMobile.mockReturnValue(true);
    mocks.useCamera.mockReturnValue({ ...baseHookReturn(), isActive: true });
    render(<CameraComponent onImageCapture={vi.fn()} />);

    expect(
      screen.getByRole('button', { name: /switch between front and back camera/i })
    ).toBeInTheDocument();
  });

  it('hides the camera-switch button on desktop', () => {
    mocks.useIsMobile.mockReturnValue(false);
    mocks.useCamera.mockReturnValue({ ...baseHookReturn(), isActive: true });
    render(<CameraComponent onImageCapture={vi.fn()} />);

    expect(
      screen.queryByRole('button', { name: /switch between front and back camera/i })
    ).not.toBeInTheDocument();
  });
});

describe('CameraComponent — captured state', () => {
  it('renders the captured image and a discard button', () => {
    mocks.useCamera.mockReturnValue({
      ...baseHookReturn(),
      capturedImage: 'data:image/jpeg;base64,abc',
    });
    render(<CameraComponent onImageCapture={vi.fn()} />);

    const img = screen.getByRole('img', { name: /photo of the product/i });
    expect(img).toHaveAttribute('src', 'data:image/jpeg;base64,abc');
    expect(screen.getByRole('button', { name: /discard photo and retake/i })).toBeInTheDocument();
  });
});
