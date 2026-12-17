import { Apple, Download, Smartphone } from "lucide-react";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";

/** Android download with a QR code, like PlanetU's. Hidden inside the app itself. */
export async function AppDownload() {
  const h = await headers();
  if (h.get("user-agent")?.includes("NodKaroApp")) return null;
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const link = `${proto}://${host}/get-app/android`;
  const qr = await QRCode.toString(link, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#1c1917", light: "#ffffff" } });

  return (
    <section id="app" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-4">
      <div className="grid items-center gap-8 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10 md:grid-cols-[1fr_auto]">
        <div className="space-y-4">
          <p className="text-sm font-semibold tracking-wide text-amber-700 uppercase">Get the app</p>
          <h2 className="text-3xl font-bold tracking-tight">NodKaro on your phone, on site.</h2>
          <p className="max-w-lg text-stone-600">Scan the code with your Android phone to download the app. It is the same account and data as the website.</p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg"><a href="/get-app/android"><Download size={18} /> Download for Android</a></Button>
          </div>
          <ol className="space-y-1 text-sm text-stone-600">
            <li className="flex gap-2"><Smartphone size={16} className="mt-0.5 shrink-0 text-amber-700" />Open the downloaded file. If Android asks, allow installs from your browser, then tap Install.</li>
            <li className="flex gap-2"><Apple size={16} className="mt-0.5 shrink-0 text-amber-700" />On iPhone, open this site in Safari, tap Share, then Add to Home Screen.</li>
          </ol>
        </div>
        <figure className="mx-auto space-y-2 text-center">
          <div className="size-48 rounded-2xl border border-stone-200 p-3 shadow-sm [&>svg]:size-full" aria-label="QR code to download the Android app" role="img" dangerouslySetInnerHTML={{ __html: qr }} />
          <figcaption className="text-xs text-stone-500">Scan to download for Android</figcaption>
        </figure>
      </div>
    </section>
  );
}
