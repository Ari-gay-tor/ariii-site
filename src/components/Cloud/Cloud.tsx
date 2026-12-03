import { cx } from "@/lib/cx";

/** A small flat cloud, used as the logo mark and in a few corners. Decorative. */
export function Cloud({ className, size = 28 }: { className?: string; size?: number }) {
  return (
    <svg
      className={cx(className)}
      width={size}
      height={size * 0.64}
      viewBox="0 0 50 32"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 28 C5 28 2 23 4 18.5 C5.5 15 9 14 11 14.5 C12 8.5 17 5 22 6 C26 2.5 33 4 35 10 C41 8.5 47 13 46 19.5 C45.5 25 41 28 36 28 Z"
        fill="#fffdf8"
        stroke="#2b2a4a"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12 23.5 C15 25 19 25 22 23.5" fill="none" stroke="#b9c6f2" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
