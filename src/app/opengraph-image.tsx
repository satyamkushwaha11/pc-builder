import { ImageResponse } from "next/og";

export const alt = "RigForge — AI PC Builder";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Branded social-share card (shown when the site is linked on X, Slack, etc.).
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #06060b 0%, #12102a 55%, #07222b 100%)",
          color: "#ececf3",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 40 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "linear-gradient(135deg, #7c5cff, #22d3ee)",
              display: "flex",
            }}
          />
          <div style={{ fontSize: 40, fontWeight: 700 }}>RigForge</div>
        </div>
        <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, maxWidth: 900 }}>
          Build the perfect PC
        </div>
        <div
          style={{
            fontSize: 76,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: -2,
            background: "linear-gradient(100deg, #7c5cff, #22d3ee)",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          without the guesswork.
        </div>
        <div style={{ fontSize: 30, color: "#9797b3", marginTop: 36, maxWidth: 820 }}>
          3 guaranteed-compatible builds from 2,000+ parts · AI-assisted · live 3D preview
        </div>
      </div>
    ),
    size,
  );
}
