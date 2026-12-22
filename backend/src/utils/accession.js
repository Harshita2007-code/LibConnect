import { BookCopy } from '../models/BookCopy.js';

/**
 * Server-owned accession numbers: ACC-<year>-<4+ digit sequence>.
 * Takes the highest existing number for the current year and adds one.
 * Callers still rely on the unique index on `accessionNumber`, so two
 * simultaneous requests cannot end up with the same number: the loser gets a
 * duplicate-key error and `createWithAccession` retries with a fresh number.
 */
export async function nextAccessionNumber() {
  const year = new Date().getFullYear();
  const prefix = `ACC-${year}-`;
  const last = await BookCopy.findOne({ accessionNumber: new RegExp(`^${prefix}\\d+$`) })
    .collation({ locale: 'en', numericOrdering: true })
    .sort({ accessionNumber: -1 })
    .select('accessionNumber')
    .lean();
  const lastSeq = last ? Number.parseInt(last.accessionNumber.slice(prefix.length), 10) : 0;
  return `${prefix}${String(lastSeq + 1).padStart(4, '0')}`;
}

export async function createWithAccession(createFn, maxAttempts = 10) {
  let lastErr;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const accessionNumber = await nextAccessionNumber();
    try {
      return await createFn(accessionNumber);
    } catch (err) {
      if (err?.code !== 11000) throw err;
      lastErr = err;
    }
  }
  throw lastErr;
}
