"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { usePixelWipe } from "./PixelWipe";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/**
 * next/link that plays the pixel wipe for a plain left click to another route. Modifier
 * clicks, new tabs, same-page links (including hash links) and reduced motion all get the
 * normal Link behaviour.
 */
export function TransitionLink({ href, onClick, ...rest }: Props) {
  const wipe = usePixelWipe();
  const reduced = usePrefersReducedMotion();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (!wipe || reduced || event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (rest.target && rest.target !== "_self") return;
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
    event.preventDefault();
    wipe.navigate(`${url.pathname}${url.search}${url.hash}`);
  };

  return <Link href={href} {...rest} onClick={handleClick} />;
}
