import { SITE_CONFIG } from '../config/site';

interface FooterProps {
  onOpenAbout: () => void;
}

export function Footer({ onOpenAbout }: FooterProps) {
  return (
    <footer className="kv-surface border-t mt-auto py-4 px-4 pb-safe">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-xs kv-muted text-center">
        <span>
          © {SITE_CONFIG.copyrightYear} {SITE_CONFIG.author}
        </span>
        <span aria-hidden="true">·</span>
        <span>All rights reserved</span>
        <span aria-hidden="true">·</span>
        <a
          href={SITE_CONFIG.githubRepoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:opacity-80"
          style={{ color: 'inherit' }}
        >
          View source on GitHub
        </a>
        <span aria-hidden="true">·</span>
        <a
          href={SITE_CONFIG.feedbackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:opacity-80"
          style={{ color: 'inherit' }}
        >
          Send feedback
        </a>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={onOpenAbout}
          className="underline hover:opacity-80 cursor-pointer bg-transparent border-0 p-0 text-xs"
          style={{ color: 'inherit' }}
        >
          About
        </button>
        <span aria-hidden="true">·</span>
        <a
          href={SITE_CONFIG.buyMeACoffeeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center hover:opacity-90 transition"
          aria-label="Buy me a coffee"
        >
          <img
            src={SITE_CONFIG.buyMeACoffeeBadgeUrl}
            alt="Buy me a coffee"
            style={{ height: '30px' }}
            loading="lazy"
          />
        </a>
      </div>
    </footer>
  );
}
