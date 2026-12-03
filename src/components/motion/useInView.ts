import { useEffect, useState } from "react";

export type InViewOptions = {
  /** Stop watching after the first time the element is in view. Default true. */
  once?: boolean;
  /** IntersectionObserver rootMargin. Default trims the bottom 10% of the viewport. */
  rootMargin?: string;
};

const DEFAULT_ROOT_MARGIN = "0px 0px -10% 0px";

/**
 * Calls `onChange` when `target` enters or leaves the viewport. With `once` (the default)
 * it reports `true` a single time and stops watching. Returns the cleanup function.
 * Without IntersectionObserver the element counts as in view on the next frame.
 */
export function watchInView(
  target: Element,
  onChange: (inView: boolean) => void,
  { once = true, rootMargin = DEFAULT_ROOT_MARGIN }: InViewOptions = {},
): () => void {
  if (typeof IntersectionObserver === "undefined") {
    const frame = requestAnimationFrame(() => onChange(true));
    return () => cancelAnimationFrame(frame);
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          onChange(true);
          if (once) observer.disconnect();
        } else if (!once) {
          onChange(false);
        }
      }
    },
    { rootMargin },
  );
  observer.observe(target);
  return () => observer.disconnect();
}

/**
 * Returns `[ref, inView]`. Attach `ref` to the element you want to watch.
 * `ref` is a callback ref (it stores the node in state), so it can be passed to any
 * element type, including the dynamic heading tags used by ScrambleText.
 */
export function useInView<T extends Element = HTMLElement>(
  options: InViewOptions = {},
): [(node: T | null) => void, boolean] {
  const { once = true, rootMargin = DEFAULT_ROOT_MARGIN } = options;
  const [node, setNode] = useState<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!node) return;
    return watchInView(node, setInView, { once, rootMargin });
  }, [node, once, rootMargin]);

  return [setNode, inView];
}
