import { Link } from "react-router-dom";
import { Typography } from "antd";
import { FIGMA_COLOR_PALETTE, type FigmaPaletteShadeRow } from "../../styles/figmaPalette";

const ROWS: FigmaPaletteShadeRow[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/**
 * Visual reference for the Figma Colors frame (BassBird).
 * Data: `src/styles/figmaPalette.ts` — name + row 1–10.
 */
export function DevFigmaPalettePage() {
  return (
    <div className="lexigo-figma-palette-page">
      <div className="lexigo-figma-palette-page-header">
        <Typography.Title level={3} style={{ margin: 0 }}>
          Colors
        </Typography.Title>
        <Typography.Paragraph type="secondary" style={{ margin: "8px 0 0" }}>
          Palette Figma (noms + rangs 1–10). Source :{" "}
          <code>src/styles/figmaPalette.ts</code> ·{" "}
          <Link to="/dev/screens">/dev/screens</Link>
        </Typography.Paragraph>
      </div>

      <div className="lexigo-figma-palette">
        <div className="lexigo-figma-palette-row lexigo-figma-palette-row--header">
          <div className="lexigo-figma-palette-name" aria-hidden />
          <div className="lexigo-figma-palette-swatches">
            {ROWS.map((row) => (
              <div key={row} className="lexigo-figma-palette-swatch-label">
                {row}
              </div>
            ))}
          </div>
        </div>

        {FIGMA_COLOR_PALETTE.map((family) => (
          <div key={family.key} className="lexigo-figma-palette-row">
            <div className="lexigo-figma-palette-name">{family.name}</div>
            <div className="lexigo-figma-palette-swatches">
              {family.shades.map((shade) => (
                <div
                  key={shade.row}
                  className="lexigo-figma-palette-swatch"
                  style={{ background: shade.hex }}
                  title={`${family.name} · ${shade.row} · ${shade.hex}`}
                  aria-label={`${family.name} row ${shade.row}`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
