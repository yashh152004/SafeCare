import { useState } from 'react';

/**
 * Placeholder hook for Phase 1 authentication form submission state.
 * TODO(Phase 1): Wire real validation, API submission, and error handling.
 */
export function useAuthPlaceholderNotice() {
  const [notice, setNotice] = useState<string | null>(null);

  const showNotConnectedNotice = (actionName: string) => {
    setNotice(
      `${actionName} is a Phase 1 structural placeholder. Connect the Spring Boot authentication API before enabling submissions.`
    );
  };

  return { notice, showNotConnectedNotice, clearNotice: () => setNotice(null) };
}
