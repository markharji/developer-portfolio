// Kept out of the "use client" files: a Server Component that imports a
// constant from one of those gets a reference to it, not the number.

/** Seconds each word takes to appear. */
export const WORD_DURATION = 0.55;
/** Seconds between one word starting and the next. */
export const WORD_STAGGER = 0.05;
