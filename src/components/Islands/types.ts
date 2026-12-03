import type { Passion } from "@/content/site";

/** Props every island component takes. */
export type IslandProps = {
  /** "fig. 02" */
  fig: string;
  passion: Passion;
  flip?: boolean;
  bobDelay?: number;
};
