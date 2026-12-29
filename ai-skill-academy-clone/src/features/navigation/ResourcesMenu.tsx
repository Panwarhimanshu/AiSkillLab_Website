import { copy } from '@/copy';
import { Link } from 'react-router';
import { resourceLinks } from './links';
import { NavMenu } from './NavMenu';
import type { Menus } from './use-menus';

export function ResourcesMenu({ menus }: { menus: Menus }) {
  return (
    <NavMenu
      menus={menus}
      name="resources"
      label={copy.nav.resources}
      alignOffset={-12}
      className="w-52 p-2"
    >
      <ul>
        {resourceLinks.map(({ to, label }) => (
          <li key={to}>
            <Link
              to={to}
              onClick={menus.closeForLink}
              className="centre-text flex h-11 items-center rounded-lg px-3.5 text-ui font-normal text-foreground transition-colors duration-(--duration-press) hover:bg-accent"
            >
              {copy.nav[label]}
            </Link>
          </li>
        ))}
      </ul>
    </NavMenu>
  );
}
