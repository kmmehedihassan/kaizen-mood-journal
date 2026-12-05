// src/app/opengraph-image.tsx — the preview card shown when a Kaizen link is shared.
import { ImageResponse } from "next/og";

export const alt = "Kaizen — a private mood journal. Get 1% better every day.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PETALS = ["#f4b942", "#4fd18b", "#46c1e0", "#ef7d57", "#e85d9b", "#6b6ef0"];

export const dynamic = "force-static";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "80px 96px",
          background: "linear-gradient(135deg, #f3fbf6 0%, #e3f4ea 55%, #dff0f6 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
          <div style={{ fontSize: 34, fontWeight: 600, color: "#2f7d5b" }}>Kaizen · mood journal</div>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, color: "#1d2630", marginTop: 20 }}>
            How are you really feeling?
          </div>
          <div style={{ fontSize: 32, color: "#4a5563", marginTop: 28, lineHeight: 1.35 }}>
            Check in daily, grow a Mood Garden, and get 1% better every day.
          </div>
        </div>
        <div style={{ position: "relative", width: 300, height: 300, display: "flex" }}>
          {PETALS.map((c, i) => {
            const a = (i / PETALS.length) * Math.PI * 2;
            return (
              <div
                key={c}
                style={{
                  position: "absolute",
                  left: 150 + Math.cos(a) * 78 - 62,
                  top: 150 + Math.sin(a) * 78 - 62,
                  width: 124,
                  height: 124,
                  borderRadius: 999,
                  background: c,
                  opacity: 0.85,
                }}
              />
            );
          })}
          <div
            style={{ position: "absolute", left: 110, top: 110, width: 80, height: 80, borderRadius: 999, background: "#fff6d6" }}
          />
        </div>
      </div>
    ),
    size
  );
}
