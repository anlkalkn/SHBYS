import type { ReactNode } from 'react';

/**
 * Wraps tokens that have intrinsic LTR direction (MRN, phone, Latin IDs, dates) so they always
 * read correctly even inside RTL text. Uses <bdi> for proper bidirectional isolation.
 */
export default function LtrText({ children }: { children: ReactNode }) {
  return (
    <bdi dir="ltr" style={{ unicodeBidi: 'isolate' }}>
      {children}
    </bdi>
  );
}
