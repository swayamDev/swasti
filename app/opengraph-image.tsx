import { ImageResponse } from "next/og";
import { PERSONAL_INFO, SITE_CONFIG } from "@/utils/constants";

export const alt = SITE_CONFIG.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "80px",
        background:
          "radial-gradient(circle at 15% 20%, rgba(141,255,105,0.35), transparent 45%), radial-gradient(circle at 90% 90%, rgba(141,255,105,0.25), transparent 40%), #000",
        color: "#fff",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 28,
          color: "#8dff69",
          letterSpacing: 2,
          textTransform: "uppercase",
          marginBottom: 24,
        }}
      >
        {PERSONAL_INFO.title}
      </div>
      <div style={{ display: "flex", fontSize: 96, fontWeight: 700 }}>
        {PERSONAL_INFO.name}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 36,
          color: "rgba(255,255,255,0.75)",
          marginTop: 24,
          maxWidth: 900,
        }}
      >
        {PERSONAL_INFO.tagline}
      </div>
    </div>,
    { ...size },
  );
}
