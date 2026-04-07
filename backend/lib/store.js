function legacyStoreError() {
  throw new Error("Legacy JSON store is disabled. The application now uses MongoDB only.");
}

export function seedStore() {
  return legacyStoreError();
}

export function readStore() {
  return legacyStoreError();
}

export function writeStore() {
  return legacyStoreError();
}

export function updateStore() {
  return legacyStoreError();
}

export function getStoreFilePath() {
  return "disabled:mongodb";
}
