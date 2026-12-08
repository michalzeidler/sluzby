const COOKIE_AGE_SECONDS = 60 * 60 * 24 * 365;
const COOKIE_CHUNK_SIZE = 3000;

function cookieOptions(maxAge: number): string {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  return `; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

function readCookie(name: string): string | null {
  const prefix = `${name}=`;
  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(prefix));
  return cookie ? cookie.slice(prefix.length) : null;
}

function writeCookie(name: string, value: string, maxAge = COOKIE_AGE_SECONDS) {
  document.cookie = `${name}=${value}${cookieOptions(maxAge)}`;
}

export const cookieStorage = {
  getItem(key: string): string | null {
    const countValue = readCookie(`${key}-chunks`);
    if (!countValue) return null;

    const count = Number.parseInt(countValue, 10);
    if (!Number.isInteger(count) || count < 1 || count > 100) return null;

    let encoded = "";
    for (let index = 0; index < count; index += 1) {
      const chunk = readCookie(`${key}-${index}`);
      if (chunk === null) return null;
      encoded += chunk;
    }

    try {
      return decodeURIComponent(encoded);
    } catch {
      return null;
    }
  },

  setItem(key: string, value: string): void {
    this.removeItem(key);
    const encoded = encodeURIComponent(value);
    const count = Math.ceil(encoded.length / COOKIE_CHUNK_SIZE);

    for (let index = 0; index < count; index += 1) {
      const start = index * COOKIE_CHUNK_SIZE;
      writeCookie(
        `${key}-${index}`,
        encoded.slice(start, start + COOKIE_CHUNK_SIZE),
      );
    }
    writeCookie(`${key}-chunks`, String(count));
  },

  removeItem(key: string): void {
    const countValue = readCookie(`${key}-chunks`);
    const count = Number.parseInt(countValue ?? "0", 10);
    if (Number.isInteger(count) && count > 0 && count <= 100) {
      for (let index = 0; index < count; index += 1) {
        writeCookie(`${key}-${index}`, "", 0);
      }
    }
    writeCookie(`${key}-chunks`, "", 0);
  },
};
