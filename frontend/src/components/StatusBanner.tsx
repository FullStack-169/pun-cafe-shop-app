interface StatusBannerProps {
  type: 'success' | 'error';
  message: string;
}

export default function StatusBanner({ type, message }: StatusBannerProps) {
  return (
    <div
      className={`status-banner ${type}`}
      role={type === 'error' ? 'alert' : 'status'}
      aria-live="polite"
    >
      {message}
    </div>
  );
}
