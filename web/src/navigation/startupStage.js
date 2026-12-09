// A saved language is a preference, not confirmation for this app launch.
// Keep confirmation in the root component, never in persistent storage.
export function startupStage({initializing, ready = true, minDone, recoveryRequired, languageConfirmed}) {
  if (initializing || !ready || !minDone) return 'splash';
  if (recoveryRequired) return 'recovery';
  if (!languageConfirmed) return 'language';
  return 'app';
}
