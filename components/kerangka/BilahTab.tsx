import { TautanMenu } from "./TautanMenu";
import { MENU } from "@/lib/akses";

/** Bilah tab bawah untuk Warga di layar di bawah 900 px. */
export function BilahTab() {
  return (
    <nav
      aria-label="Menu utama"
      className="sticky bottom-0 flex border-t border-garis bg-permukaan pt-[8px] pb-[max(14px,env(safe-area-inset-bottom))] lebar:hidden"
    >
      {MENU.Warga.map((item) => (
        <TautanMenu key={item.href} item={item} gaya="tab" />
      ))}
    </nav>
  );
}
