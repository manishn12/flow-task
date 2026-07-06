import { createPortal } from 'react-dom';
import useLoaderStore from '@store/loaderStore';
import styles from './GlobalLoader.module.scss';

const GlobalLoader = () => {
  const { isLoading, message } = useLoaderStore();

  if (!isLoading) return null;

  return createPortal(
    <div className={styles.overlay} role="status" aria-live="polite">
      <div className={styles.box}>
        <div className={styles.spinner} />
        <p className={styles.message}>{message}</p>
      </div>
    </div>,
    document.body
  );
};

export default GlobalLoader;
