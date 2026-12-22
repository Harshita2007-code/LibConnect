/**
 * The API returns lists a page at a time (max 100 items per page).
 * `fetchAllPages` keeps asking for the next page until everything is loaded,
 * so large libraries are not silently cut off at the first 100 records.
 *
 * fetchPage: (page, limit) => Promise<{ items, pagination }>
 * A safety cap (maxPages) stops a runaway loop; 30 pages = 3,000 records.
 */
export async function fetchAllPages(fetchPage, { limit = 100, maxPages = 30 } = {}) {
  let page = 1;
  let items = [];
  let totalPages = 1;

  do {
    const res = await fetchPage(page, limit);
    items = items.concat(res?.items || []);
    totalPages = res?.pagination?.totalPages || 1;
    page += 1;
  } while (page <= totalPages && page <= maxPages);

  return { items, truncated: page <= totalPages };
}
