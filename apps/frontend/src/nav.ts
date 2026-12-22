import { createContext, useContext } from 'react';

/** The current page key and the page shown before it, as the prototype's navigate() tracked them. */
export const NavContext = createContext<{ page: string; old: string }>({ page: 'home', old: '' });
export const useNav = () => useContext(NavContext);
