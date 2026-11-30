const SESSION_KEY = 'horae.broken.v1';

/** True the first time Horae opens in a browser session (a tab's lifetime); marks it as seen. */
export function firstOpenOfSession(): boolean {
  try {
    if (sessionStorage.getItem(SESSION_KEY)) return false;
    sessionStorage.setItem(SESSION_KEY, '1');
    return true;
  } catch {
    return true;
  }
}
