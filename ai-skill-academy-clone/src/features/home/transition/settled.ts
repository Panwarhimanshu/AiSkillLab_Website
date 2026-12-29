import { createContext, useContext } from 'react';

/** False while the featured courses are still arriving with the scroll. */
export const SettledContext = createContext(true);
export const useSettled = () => useContext(SettledContext);
