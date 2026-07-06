import { AlertTriangle, RotateCcw } from 'lucide-react';
import styles from './ErrorFallback.module.scss';

const ErrorFallback = ({ error, resetErrorBoundary }) => (
  <div className={styles.container} role="alert">
    <div className={styles.card}>
      <span className={styles.icon}>
        <AlertTriangle size={28} strokeWidth={1.5} />
      </span>
      <h2 className={styles.title}>Something went wrong</h2>
      <p className={styles.message}>{error?.message || 'An unexpected error occurred.'}</p>
      <button className={styles.btn} onClick={resetErrorBoundary}>
        <RotateCcw size={14} strokeWidth={2} />
        Try again
      </button>
    </div>
  </div>
);

export default ErrorFallback;
