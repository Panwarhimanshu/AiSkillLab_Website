/**
 * Lets the old screen slide away while the new one is already usable. A copy
 * without names or labels moves on top and removes itself, so nothing waits.
 */
export function slideAway(root: HTMLElement | null, back: boolean) {
  const old = root?.querySelector<HTMLElement>('.ob-content');
  if (
    !old?.animate ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }
  const { left, top, width, height } = old.getBoundingClientRect();
  const ghost = old.cloneNode(true) as HTMLElement;
  // Repeated names would take the selection away from the real choices.
  for (const item of ghost.querySelectorAll('[name], [id]')) {
    item.removeAttribute('name');
    item.removeAttribute('id');
  }
  ghost.inert = true;
  ghost.setAttribute('aria-hidden', 'true');
  ghost.style.cssText = `position:fixed;z-index:10;pointer-events:none;animation:none;left:${left}px;top:${top}px;width:${width}px;height:${height}px`;
  document.body.append(ghost);
  const away = ghost.animate(
    { opacity: 0, transform: `translateX(${back ? 32 : -32}px)` },
    { duration: 180, easing: 'ease-out', fill: 'forwards' },
  );
  const remove = () => ghost.remove();
  away.finished.then(remove, remove);
}
