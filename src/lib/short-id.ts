const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";

export function randomShortId(length = 7): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

const ID_PATTERN = /^[0-9a-z]{4,16}$/;
export function isValidShortId(id: string): boolean {
  return ID_PATTERN.test(id);
}
