import { Button } from './Button';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div 
      role="alert"
      className="card p-6 text-center"
    >
      <p className="text-sm mb-4" style={{ color: 'var(--danger)' }}>
        {message}
      </p>
      {onRetry && (
        <Button variant="ghost" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
