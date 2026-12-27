/**
 * Menambahkan basePath ke path file di folder /public.
 * next/image tidak melakukannya sendiri untuk src berupa string.
 */
export function asset(path: string): string {
  return encodeURI(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`);
}
