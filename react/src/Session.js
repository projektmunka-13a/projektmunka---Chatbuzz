// A bejelentkezett felhasználó megjegyzése a böngészőben, hogy az oldalfrissítés ne léptesse ki.
const STORAGE_KEY = "chatbuzz-user";

export function loadUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export const saveUser = (user) => localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
export const clearUser = () => localStorage.removeItem(STORAGE_KEY);    