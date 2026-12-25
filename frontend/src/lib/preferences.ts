/** Theme and language only. Nothing personal goes to localStorage. */
type Preference = "m3ak.theme" | "m3ak.language" | "m3ak.notice";

export function readPreference(key: Preference) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function savePreference(key: Preference, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked: the choice lasts until the page is closed.
  }
}
