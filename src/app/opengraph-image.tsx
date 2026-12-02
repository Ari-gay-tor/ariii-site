import { ImageResponse } from "next/og";

export const alt = "Ari: I build things to find out how they work.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// This image is rendered outside the page's CSS, so the colours are literal values.
const IVORY = "#fbf8f1";
const CARD = "#e2d9f8";
const TITLE_BAR = "#f1ecfc";
const INK = "#2a2538";
const LINK = "#6a52b8";
const DOT_PINK = "#f9d9e5";
const DOT_BUTTER = "#f8ebc0";
const DOT_MATCHA = "#dae8c6";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", padding: 48, background: IVORY }}>
        <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, background: CARD, borderRadius: 28 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              height: 60,
              padding: "0 28px",
              background: TITLE_BAR,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
            }}
          >
            <div style={{ display: "flex", width: 18, height: 18, borderRadius: 9, background: DOT_PINK }} />
            <div style={{ display: "flex", width: 18, height: 18, borderRadius: 9, background: DOT_BUTTER }} />
            <div style={{ display: "flex", width: 18, height: 18, borderRadius: 9, background: DOT_MATCHA }} />
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              flexGrow: 1,
              padding: "56px 80px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 110, lineHeight: 1, color: INK }}>Ari</div>
              <div style={{ display: "flex", marginTop: 28, fontSize: 44, color: INK }}>
                I build things to find out how they work.
              </div>
            </div>
            <div style={{ display: "flex", fontSize: 34, color: LINK }}>ariii.me</div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
