import type { ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  intro: string;
  imageUrl?: string;
  imageAlt?: string;
  aside?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  intro,
  imageUrl = '/images/pharmacy-dispensing.jpg',
  imageAlt = '',
  aside,
}: PageHeaderProps) {
  return (
    <section className="page-header-band">
      <img
        src={imageUrl}
        alt={imageAlt}
        className="page-header-bg"
        aria-hidden={imageAlt === ''}
      />
      <div className="page-header-overlay" aria-hidden="true" />
      <div className="container page-header-inner">
        <div>
          {eyebrow && <span className="page-header-eyebrow">{eyebrow}</span>}
          <h1 className="page-title">{title}</h1>
          <p className="page-intro">{intro}</p>
        </div>
        {aside && <div className="page-header-aside">{aside}</div>}
      </div>
    </section>
  );
}
