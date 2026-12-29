import { Link } from 'react-router';

/** Temporary text wordmark until the official logo is supplied. */
export function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className="flex min-h-11 shrink-0 flex-col justify-center rounded-sm whitespace-nowrap"
    >
      <span className="text-title text-ui leading-tight text-foreground md:text-base">
        AI Skill Academy
      </span>
      <span className="text-2xs leading-snug font-normal text-body transition-colors duration-250 group-data-glass:text-foreground">
        Powered by Kanan
      </span>
    </Link>
  );
}
