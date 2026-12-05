// Everything the whole app shares, around every screen: the interface language and who is signed in.
import type { ReactNode } from 'react';
import { I18nProvider } from '@/core/i18n';
import { deviceStore } from '@/core/services';
import { SessionProvider } from '@/features/auth/session';

export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <I18nProvider store={deviceStore}>
      <SessionProvider>{children}</SessionProvider>
    </I18nProvider>
  );
}
