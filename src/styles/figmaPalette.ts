/**
 * BassBird / Ant Design color palette from Figma
 * https://www.figma.com/design/N8ZEqKX968Z57UCC0IwzV3/BassBird?node-id=4723-236084
 *
 * Each family has a display `name` and shades numbered **1–10** (light → dark).
 */

export type FigmaPaletteShadeRow = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type FigmaPaletteShade = {
  /** Column / step in Figma (1 = lightest, 10 = darkest). */
  row: FigmaPaletteShadeRow;
  hex: string;
};

export type FigmaPaletteFamily = {
  /** Stable token key (CSS: --palette-{key}-{row}). */
  key: string;
  /** Display name from Figma. */
  name: string;
  shades: readonly FigmaPaletteShade[];
};

function shadeTuple(hexes: readonly string[]): FigmaPaletteShade[] {
  return hexes.map((hex, i) => ({
    row: (i + 1) as FigmaPaletteShadeRow,
    hex,
  }));
}

/** Ordered as in the Figma “Colors” frame. */
export const FIGMA_COLOR_PALETTE: readonly FigmaPaletteFamily[] = [
  {
    key: "red",
    name: "Dust Red",
    shades: shadeTuple([
      "#fff1f0",
      "#ffccc7",
      "#ffa39e",
      "#ff7875",
      "#ff4d4f",
      "#f5222d",
      "#cf1322",
      "#a8071a",
      "#820014",
      "#5c0011",
    ]),
  },
  {
    key: "volcano",
    name: "Volcano",
    shades: shadeTuple([
      "#fff2e8",
      "#ffd8bf",
      "#ffbb96",
      "#ff9c6e",
      "#ff7a45",
      "#fa541c",
      "#d4380d",
      "#ad2102",
      "#871400",
      "#610b00",
    ]),
  },
  {
    key: "orange",
    name: "Sunset Orange",
    shades: shadeTuple([
      "#fff7e6",
      "#ffe7ba",
      "#ffd591",
      "#ffc069",
      "#ffa940",
      "#fa8c16",
      "#d46b08",
      "#ad4e00",
      "#873800",
      "#612500",
    ]),
  },
  {
    key: "gold",
    name: "Calendula Gold",
    shades: shadeTuple([
      "#fffbe6",
      "#fff1b8",
      "#ffe58f",
      "#ffd666",
      "#ffc53d",
      "#faad14",
      "#d48806",
      "#ad6800",
      "#874d00",
      "#613400",
    ]),
  },
  {
    key: "yellow",
    name: "Sunrise Yellow",
    shades: shadeTuple([
      "#feffe6",
      "#ffffb8",
      "#fffb8f",
      "#fff566",
      "#ffec3d",
      "#fadb14",
      "#d4b106",
      "#ad8b00",
      "#876800",
      "#614700",
    ]),
  },
  {
    key: "lime",
    /** Figma row label says “Sunrise Yellow”; token/key is lime. */
    name: "Lime",
    shades: shadeTuple([
      "#fcffe6",
      "#f4ffb8",
      "#eaff8f",
      "#d3f261",
      "#bae637",
      "#a0d911",
      "#7cb305",
      "#5b8c00",
      "#3f6600",
      "#254000",
    ]),
  },
  {
    key: "green",
    name: "Polar Green",
    shades: shadeTuple([
      "#f6ffed",
      "#d9f7be",
      "#b7eb8f",
      "#95de64",
      "#73d13d",
      "#52c41a",
      "#389e0d",
      "#237804",
      "#135200",
      "#092b00",
    ]),
  },
  {
    key: "cyan",
    name: "Cyan",
    shades: shadeTuple([
      "#e6fffb",
      "#b5f5ec",
      "#87e8de",
      "#5cdbd3",
      "#36cfc9",
      "#13c2c2",
      "#08979c",
      "#006d75",
      "#00474f",
      "#002329",
    ]),
  },
  {
    key: "blue",
    name: "Daybreak Blue",
    shades: shadeTuple([
      "#e6f4ff",
      "#bae0ff",
      "#91caff",
      "#69b1ff",
      "#4096ff",
      "#1677ff",
      "#0958d9",
      "#003eb3",
      "#002c8c",
      "#001d66",
    ]),
  },
  {
    key: "geekblue",
    name: "Geek Blue",
    shades: shadeTuple([
      "#f0f5ff",
      "#d6e4ff",
      "#adc6ff",
      "#85a5ff",
      "#597ef7",
      "#2f54eb",
      "#1d39c4",
      "#10239e",
      "#061178",
      "#030852",
    ]),
  },
  {
    key: "purple",
    name: "Golden Purple",
    shades: shadeTuple([
      "#f9f0ff",
      "#efdbff",
      "#d3adf7",
      "#b37feb",
      "#9254de",
      "#722ed1",
      "#531dab",
      "#391085",
      "#22075e",
      "#120338",
    ]),
  },
  {
    key: "magenta",
    name: "French Magenta",
    shades: shadeTuple([
      "#fff0f6",
      "#ffd6e7",
      "#ffadd2",
      "#ff85c0",
      "#f759ab",
      "#eb2f96",
      "#c41d7f",
      "#9e1068",
      "#780650",
      "#520339",
    ]),
  },
  {
    key: "gray",
    name: "Gray",
    shades: shadeTuple([
      "#ffffff",
      "#fafafa",
      "#f5f5f5",
      "#f0f0f0",
      "#d9d9d9",
      "#bfbfbf",
      "#8c8c8c",
      "#595959",
      "#434343",
      "#262626",
    ]),
  },
] as const;

export function getFigmaPaletteColor(key: string, row: FigmaPaletteShadeRow): string | undefined {
  const family = FIGMA_COLOR_PALETTE.find((f) => f.key === key);
  return family?.shades.find((s) => s.row === row)?.hex;
}

/** CSS custom-property name: --palette-red-6 */
export function figmaPaletteCssVar(key: string, row: FigmaPaletteShadeRow): string {
  return `--palette-${key}-${row}`;
}

/** Verbox UI accent — Daybreak Blue · column/row 4 (Figma Colors). */
export const VERBOX_ACCENT = {
  name: "Daybreak Blue",
  key: "blue",
  row: 4 as FigmaPaletteShadeRow,
  hex: getFigmaPaletteColor("blue", 4) ?? "#69b1ff",
  softHex: getFigmaPaletteColor("blue", 1) ?? "#e6f4ff",
  strongHex: getFigmaPaletteColor("blue", 6) ?? "#1677ff",
} as const;

/** Generate `:root { --palette-… }` block for global.css / runtime inject. */
export function figmaPaletteCssVariables(): string {
  const lines: string[] = [":root {"];
  for (const family of FIGMA_COLOR_PALETTE) {
    for (const shade of family.shades) {
      lines.push(`  ${figmaPaletteCssVar(family.key, shade.row)}: ${shade.hex};`);
    }
  }
  lines.push("}");
  return lines.join("\n");
}
