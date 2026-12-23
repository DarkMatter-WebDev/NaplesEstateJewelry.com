/** Supabase answers at most 1,000 rows to one request. */
const CHUNK = 1_000;

interface Answer {
  data: unknown[] | null;
  error: { message: string } | null;
}

/**
 * Every row of a query, however many there are: asks again until a request
 * comes back short. The query must have a fixed order (end it with `id`). An
 * error on any request is returned with no rows, never a part of the list.
 */
export async function readAllRows(request: (from: number, to: number) => PromiseLike<Answer>): Promise<Answer> {
  const rows: unknown[] = [];
  for (;;) {
    const { data, error } = await request(rows.length, rows.length + CHUNK - 1);
    if (error) return { data: null, error };
    rows.push(...(data ?? []));
    if ((data?.length ?? 0) < CHUNK) return { data: rows, error: null };
  }
}
