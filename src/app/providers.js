'use client';

import { SessionProvider } from 'next-auth/react';

/**
 * Application providers wrapper
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @param {Object} [props.session]
 */
export function Providers({ children, session }) {
  return (
    <SessionProvider session={session}>
      {children}
    </SessionProvider>
  );
}

