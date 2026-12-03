import { ImageResponse } from "next/og";

export const alt = "Ari: hobbies, writing and a few things made, from Kolkata.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// This image is rendered outside the page's CSS, so the colours are literal values.
const SKY_TOP = "#b9c6f2";
const SKY_BOTTOM = "#f3e9f6";
const CARD = "#fffdf8";
const TITLE_BAR = "#eceffc";
const INK = "#2b2a4a";
const LINK = "#4a52b0";
const DOT_PINK = "#f2b6c9";
const DOT_APRICOT = "#f8c58f";
const DOT_MINT = "#a8d9bc";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          padding: 72,
          background: `linear-gradient(${SKY_TOP}, ${SKY_BOTTOM})`,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flexGrow: 1,
            background: CARD,
            border: `3px solid ${INK}`,
            borderRadius: 36,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              height: 66,
              padding: "0 30px",
              background: TITLE_BAR,
              borderBottom: `3px solid ${INK}`,
            }}
          >
            <div style={{ display: "flex", width: 22, height: 22, borderRadius: 11, background: DOT_PINK, border: `2px solid ${INK}` }} />
            <div style={{ display: "flex", width: 22, height: 22, borderRadius: 11, background: DOT_APRICOT, border: `2px solid ${INK}` }} />
            <div style={{ display: "flex", width: 22, height: 22, borderRadius: 11, background: DOT_MINT, border: `2px solid ${INK}` }} />
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              flexGrow: 1,
              padding: "48px 72px 44px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 128, lineHeight: 1, color: INK }}>Ari</div>
              <div style={{ display: "flex", marginTop: 28, fontSize: 42, color: INK }}>
                motorcycles · PC builds · local AI · quiet horror games · microgreens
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
