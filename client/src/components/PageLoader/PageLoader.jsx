import styles from './PageLoader.module.scss';

const PageLoader = ({ message = 'Loading...' }) => (
  <div className={styles.container}>
    <div className={styles.spinner} />
    <p className={styles.message}>{message}</p>
  </div>
);

export default PageLoader;
