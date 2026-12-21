import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import { LETTERS, MARK } from "@/components/ui/Logo";
import { HERO_COPY } from "@/content/journey";
import { SITE } from "@/content/site";

export const alt = `${SITE.name}: ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FONT_CSS =
  "https://fonts.googleapis.com/css2?family=Funnel+Display:wght@500";

/** The heading font and the hero scene. Like next/font, only in the build. */
async function loadAssets() {
  "use cache";
  cacheLife("max");
  const css = await (await fetch(FONT_CSS)).text();
  const url = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(css);
  if (!url?.[1]) throw new Error("Google Fonts did not list Funnel Display");
  const [font, scene] = await Promise.all([
    fetch(url[1]).then((response) => response.arrayBuffer()),
    readFile(join(process.cwd(), "src/app/share-scene.jpg"), "base64"),
  ]);
  return { font, scene };
}

/** What people see when they share the site. The picture is the hero scene. */
export default async function ShareImage() {
  const { font, scene } = await loadAssets();
  const [line1, line2] = HERO_COPY.headline;

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        backgroundColor: "#051017",
        color: "#ffffff",
        fontFamily: "Funnel Display",
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: next/image does not work in here */}
      <img
        alt=""
        src={`data:image/jpeg;base64,${scene}`}
        width={1200}
        height={630}
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "100%",
          paddingTop: 44,
        }}
      >
        <svg aria-hidden="true" width="170" height="36" viewBox="0 0 376.4 80">
          <path fill="#007358" d={MARK.green} />
          <path fill="#dddddd" d={MARK.grey} />
          <path fill="#dddddd" d={LETTERS} />
        </svg>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginTop: 40,
            fontSize: 84,
            letterSpacing: "-0.045em",
            lineHeight: 1,
          }}
        >
          <span>{line1}</span>
          <span>{line2}</span>
        </div>
      </div>
    </div>,
    { ...size, fonts: [{ name: "Funnel Display", data: font, weight: 500 }] },
  );
}
