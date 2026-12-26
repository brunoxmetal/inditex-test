import { sanitizeHtml } from '@/shared/lib/sanitizeHtml';
import type { HtmlDescriptionProps } from './HtmlDescription.types';
import styles from './HtmlDescription.module.css';

export function HtmlDescription({ html }: HtmlDescriptionProps) {
  const safeHtml = sanitizeHtml(html);

  if (!safeHtml) {
    return null;
  }

  return <div className={styles.description} dangerouslySetInnerHTML={{ __html: safeHtml }} />;
}
