import Link from 'next/link';
import type { ReactNode } from 'react';
import photo from '@/assets/login-bracelet.jpg';
import styles from './SignInShell.module.css';

/** The sign-in page pairs the original campaign photograph with the account form. */
export function SignInShell({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <main className={styles.screen}>
      <div className={styles.card}>
        <section className={styles.formPanel} dir="rtl" aria-labelledby="sign-in-title">
          <div className={styles.formContent}>
            <Link href="/" className={styles.logoLink} aria-label="بازگشت به صفحهٔ اصلی پردیس جواهریان">
              <span className={styles.logo} aria-hidden="true" />
            </Link>
            <header className={styles.heading}>
              <h1 id="sign-in-title">{title}</h1>
              {description && <p>{description}</p>}
            </header>
            {children}
          </div>
        </section>
        <div className={styles.visual} aria-hidden="true">
          <img src={photo.src} alt="" className={styles.photo} />
        </div>
      </div>
    </main>
  );
}