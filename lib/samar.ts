/** NIK dan nomor KK untuk daftar: 9900********0001. */
export function samar(nomor: string | null): string {
  return nomor ? `${nomor.slice(0, 4)}********${nomor.slice(-4)}` : "(belum terbit)";
}
