export const PAGE_COUNT = 8;
export const MAX_BYTES = 50_000_000;
export const MIN_SIDE = 800;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const STAGES = [
  { id: "raw", name: "Raw" },
  { id: "cleaned", name: "Cleaned" },
  { id: "typeset", name: "Typeset" },
  { id: "final", name: "Final" },
] as const;

export type Stage = (typeof STAGES)[number]["id"];
export type Destination = { page: number; stage: Stage };
export type Asset = { name: string; url: string; width: number; height: number; bytes?: number };
export type AssetMap = Record<string, Asset>;

export const assetKey = ({ page, stage }: Destination) => `${page}:${stage}`;
export const pageLabel = (page: number) => String(page).padStart(2, "0");
export const stageLabel = (stage: Stage) => STAGES.find((item) => item.id === stage)!.name;

const compositions = [
  "M42 380 210 192 304 312 438 158 623 366 786 211 860 302V465H42Z",
  "M42 443 145 234 294 174 393 291 520 228 658 305 860 261V465H42Z",
  "M42 362 229 310 346 161 489 241 604 187 785 359 860 300V465H42Z",
  "M42 418 172 260 290 348 452 226 566 112 721 279 860 193V465H42Z",
];

export function demoImage(page: number, stage: Stage) {
  const background = stage === "raw" ? "#ded7ca" : "#e7e1dc";
  const ink = stage === "final" ? "#2f2651" : "#252337";
  const moonX = 170 + page * 67;
  const illustration = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200">
    <defs>
      <pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.25" fill="${ink}"/>
      </pattern>
      <pattern id="lines" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <path d="M0 0V14" stroke="${ink}" stroke-width="3"/>
      </pattern>
      <clipPath id="sky"><rect x="42" y="48" width="818" height="417"/></clipPath>
    </defs>
    <rect width="900" height="1200" fill="${background}"/>
    <g clip-path="url(#sky)">
      <rect x="42" y="48" width="818" height="417" fill="#b5a9cc"/>
      <rect x="42" y="48" width="818" height="417" fill="url(#dots)" opacity=".42"/>
      <circle cx="${moonX}" cy="${145 + (page % 3) * 25}" r="82" fill="#f3efea"/>
      <path d="${compositions[(page - 1) % compositions.length]}" fill="${ink}"/>
      <path d="M42 402q246-107 404-16t414-35v114H42z" fill="#77708e"/>
      <path d="M42 443q255-99 477-29t341-15v66H42z" fill="#302c42"/>
    </g>
    <rect x="42" y="48" width="818" height="417" fill="none" stroke="${ink}" stroke-width="8"/>
    <rect x="42" y="490" width="474" height="472" fill="#d4c9dc" stroke="${ink}" stroke-width="8"/>
    <rect x="540" y="490" width="320" height="472" fill="${ink}" stroke="${ink}" stroke-width="8"/>
    <path d="M55 944 157 711 223 771 316 557 481 944z" fill="url(#lines)" opacity=".64"/>
    <path d="M134 928l75-176 123 50 52 126zm45-191 24-98 73-29 60 40-39 105z" fill="${ink}"/>
    <ellipse cx="696" cy="674" rx="102" ry="77" fill="#f3efea"/>
    <path d="M645 751l-39 44 81-48m-47-86h107m-107 22h78" fill="#f3efea" stroke="#f3efea" stroke-width="8"/>
    <path d="M646 660h102m-92 25h63" stroke="#90879f" stroke-width="5" stroke-linecap="round"/>
    <path d="M42 1002h818" stroke="${ink}" stroke-width="5"/>
    <text x="44" y="1092" font-family="sans-serif" font-weight="bold" font-size="66" fill="${ink}">${pageLabel(page)}</text>
    <text x="44" y="1140" font-family="sans-serif" font-size="22" fill="${ink}">NYXO / DEMO</text>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(illustration)}`;
}

export const SEED_ASSETS: AssetMap = {};
for (const [stage, count] of [["raw", 8], ["cleaned", 5], ["typeset", 3], ["final", 1]] as const) {
  for (let page = 1; page <= count; page++) {
    SEED_ASSETS[assetKey({ page, stage })] = {
      name: `${pageLabel(page)}-${stage}.png`, url: demoImage(page, stage), width: 900, height: 1200,
    };
  }
}

export async function demoFile(page: number, stage: Stage) {
  const image = new Image();
  image.src = demoImage(page, stage);
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1200;
  canvas.getContext("2d")!.drawImage(image, 0, 0);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((data) => data ? resolve(data) : reject(new Error("Demo image could not be prepared.")), "image/png");
  });
  return new File([blob], `${pageLabel(page)}-${stage}-demo.png`, { type: "image/png" });
}
