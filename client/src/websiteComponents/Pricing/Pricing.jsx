import { Check } from 'lucide-react';
import { APP_ROUTES } from '@utils/env';
import styles from './Pricing.module.scss';

const FREE_FEATURES = [
  'Up to 3 projects',
  'Up to 5 members per project',
  'Kanban boards',
  'Basic task management',
  'Comments & mentions',
  '1 GB storage',
];

const PRO_FEATURES = [
  'Unlimited projects',
  'Unlimited members',
  'Everything in Free',
  'Role-based access control',
  'Custom task statuses',
  'Task priorities & due dates',
  'Advanced analytics & reports',
  'Priority support',
  '20 GB storage',
];

const Pricing = () => (
  <section className={styles.section} id="pricing">
    <div className={styles.wrap}>
      <div className={styles.head}>
        <p className={styles.eyebrow}>{'// SIMPLE PRICING'}</p>
        <h2 className={styles.h2}>Start free, scale when ready.</h2>
        <p className={styles.sub}>No hidden fees. No per-seat chaos. One flat price for your whole team.</p>
      </div>

      <div className={styles.grid}>

        {/* Free tier */}
        <div className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.tier}>Free</span>
            <div className={styles.price}>
              <span className={styles.amount}>$0</span>
              <span className={styles.period}>/month</span>
            </div>
            <p className={styles.cardDesc}>Perfect for small teams and side projects getting started.</p>
          </div>
          <a href={APP_ROUTES.signup} className={styles.btnSecondary}>Get Started Free</a>
          <ul className={styles.features}>
            {FREE_FEATURES.map(f => (
              <li key={f} className={styles.feature}>
                <Check size={14} strokeWidth={2.5} className={styles.check} />
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Pro tier */}
        <div className={`${styles.card} ${styles.featured}`}>
          <div className={styles.cardHead}>
            <div className={styles.tierRow}>
              <span className={styles.tier}>Pro</span>
              <span className={styles.badge}>Most popular</span>
            </div>
            <div className={styles.price}>
              <span className={styles.amount}>$10</span>
              <span className={styles.period}>/month</span>
            </div>
            <p className={styles.cardDesc}>For growing teams that need more power and fewer limits.</p>
          </div>
          <a href={APP_ROUTES.signup} className={styles.btnPrimary}>Get Started with Pro</a>
          <ul className={styles.features}>
            {PRO_FEATURES.map(f => (
              <li key={f} className={styles.feature}>
                <Check size={14} strokeWidth={2.5} className={styles.check} />
                {f}
              </li>
            ))}
          </ul>
        </div>

      </div>
    </div>
  </section>
);

export default Pricing;
