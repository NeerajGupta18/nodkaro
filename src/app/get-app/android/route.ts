import { NextResponse } from "next/server";

/** Always points at the newest APK, so the QR code never needs to change. */
export function GET() {
  const repo = process.env.APP_REPO || "NeerajGupta18/nodkaro";
  return NextResponse.redirect(process.env.APK_URL || `https://github.com/${repo}/releases/latest/download/nodkaro.apk`, 307);
}
