import { NextResponse, type NextRequest } from "next/server";
import { bacaToken, buatToken, COOKIE_SESI, opsiCookieSesi, sisaSesi } from "@/lib/sesi";
import { COOKIE_GESER, jam } from "@/lib/waktu";

/**
 * Memeriksa kedaluwarsa lebih dulu, baru memperbarui aktif_pada. Status akun dan peran
 * diperiksa wajibPeran() di setiap halaman, server action, dan route handler.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname, searchParams } = request.nextUrl;
  const membaca = request.method === "GET" || request.method === "HEAD";
  const token = request.cookies.get(COOKIE_SESI)?.value;
  const sesi = await bacaToken(token);
  const waktu = jam(request.cookies.get(COOKIE_GESER)?.value);

  // wajibMasuk() mengalihkan ke sini bila akun sudah nonaktif: cookie-nya dihapus, bukan diperpanjang.
  const ditolakServer = pathname === "/masuk" && searchParams.get("sebab") === "habis";

  if (!sesi || sisaSesi(sesi, waktu) < 0 || ditolakServer) {
    // Server action (POST) diteruskan apa adanya: wajibPeran() yang mengalihkan ke /masuk.
    if (!membaca || pathname === "/sesi") return NextResponse.next();
    const tujuan = new URL(`/masuk?sebab=${token ? "habis" : "belum"}`, request.url);
    const respons = pathname === "/masuk" ? NextResponse.next() : NextResponse.redirect(tujuan);
    if (token) respons.cookies.delete(COOKIE_SESI);
    return respons;
  }

  const respons = NextResponse.next();
  // GET /sesi hanya menanyakan sisa waktu, jadi bukan aktivitas pengguna.
  if (membaca && pathname === "/sesi") return respons;
  const baru = await buatToken({ ...sesi, aktif_pada: waktu.getTime() });
  respons.cookies.set(COOKIE_SESI, baru, opsiCookieSesi(request.headers));
  return respons;
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png).*)",
      // Prefetch bukan aktivitas pengguna. Next menghapus penandanya sebelum proxy berjalan,
      // jadi penyaringannya harus di sini.
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
