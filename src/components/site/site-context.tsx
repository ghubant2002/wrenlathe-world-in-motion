import { createContext, useContext } from "react";

export interface SiteContextValue {
  /** True once the loader has finished and intro animations may play. */
  ready: boolean;
  scrollTo: (id: string) => void;
}

export const SiteContext = createContext<SiteContextValue>({
  ready: false,
  scrollTo: () => {},
});

export const useSite = () => useContext(SiteContext);
