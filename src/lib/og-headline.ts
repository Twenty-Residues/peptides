/**
 * Share-card headline sizing, kept apart from og.tsx (which loads next/og) so
 * it can be unit-tested. 62px up to 90 characters, 50px up to 140, 42px
 * beyond; og.tsx also clamps the headline at three lines.
 */
export const OG_HEADLINE_LINES = 3;

export function headlineSize(headline: string): number {
  if (headline.length > 140) return 42;
  if (headline.length > 90) return 50;
  return 62;
}
