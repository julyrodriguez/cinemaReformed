import type { RoomIssues, RoomLayout, SeatInfo } from "../app/screens/ControlSalasScreen";

export type SalasMapHtmlMode = "blank" | "with-issues";

export interface SalaMapExportItem {
  id: number;
  name: string;
  capacity: number;
  layout: RoomLayout;
  issues?: RoomIssues;
}

export interface BuildSalasMapsHtmlOptions {
  cineLabel: string;
  mode: SalasMapHtmlMode;
  salas: SalaMapExportItem[];
  generatedAt?: Date;
}

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const sanitizeFileNamePart = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "cine";

export const buildSalasMapsHtml = ({
  cineLabel,
  mode,
  salas,
  generatedAt = new Date(),
}: BuildSalasMapsHtmlOptions): string => {
  const showIssues = mode === "with-issues";
  const formattedDate = generatedAt.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const safeCineLabel = escapeHtml(cineLabel);
  const titleSuffix = showIssues ? "con Fallas Marcadas" : "en Blanco";

  const legendHtml = `
    <div class="legend">
      <span class="legend-item"><span class="legend-box legend-normal">1</span> Normal</span>
      <span class="legend-item"><span class="legend-box legend-dbox">1</span> <strong>D-BOX</strong></span>
      ${
        showIssues
          ? `<span class="legend-item"><span class="legend-box legend-fault">1</span> Con falla</span>`
          : ""
      }
    </div>
  `;

  const salaPagesHtml = salas
    .map((sala) => {
      const { layout, issues } = sala;
      const roomIssues = issues || {};
      const damagedCount = Object.keys(roomIssues).length;

      const maxCol = Math.max(1, layout.maxCol || 1);
      const validAisles = (layout.aisles || [])
        .filter((a) => Number.isFinite(a) && a > 0 && a < maxCol)
        .sort((a, b) => a - b);

      const numRows = Math.max(1, layout.rows.length);
      const numRowAisles = (layout.rowAisles || []).filter((r) => layout.rows.includes(r)).length;

      // Compute optimal seat size in mm for full A4 landscape page (297mm x 210mm, 8mm margins => 281mm x 194mm)
      const usableWidthMm = 266.0;
      const rowLabelsMm = 14.0; // 7mm left + 7mm right
      const aislesMm = validAisles.length * 5.0;
      const colGapsMm = Math.max(0, maxCol - 1) * 1.0;
      const maxSeatWidthMm = Math.max(3.0, (usableWidthMm - rowLabelsMm - aislesMm - colGapsMm) / maxCol);

      const usableHeightMm = 132.0; // Leaves room for header, PANTALLA, and 3 comment lines
      const rowAislesMm = numRowAisles * 4.5;
      const rowGapsMm = Math.max(0, numRows - 1) * 1.0;
      const maxSeatHeightMm = Math.max(3.0, (usableHeightMm - rowAislesMm - rowGapsMm) / numRows);

      const seatSizeMm = Number(
        Math.min(9.5, Math.max(3.8, Math.min(maxSeatWidthMm, maxSeatHeightMm))).toFixed(2)
      );
      const fontSizePt =
        seatSizeMm >= 8.2 ? 9.5 : seatSizeMm >= 6.8 ? 8.5 : seatSizeMm >= 5.5 ? 7.5 : 6.5;

      const rowsHtml = layout.rows
        .map((rowName) => {
          const rowSeats = layout.seats[rowName];
          if (!rowSeats) return "";

          const sections: SeatInfo[][] = [];
          let prev = 0;
          validAisles.forEach((aisleIndex) => {
            sections.push(rowSeats.slice(prev, aisleIndex));
            prev = aisleIndex;
          });
          sections.push(rowSeats.slice(prev, maxCol));

          const sectionsHtml = sections
            .map((section, sectionIdx) => {
              const seatsHtml = section
                .map((seat) => {
                  if (seat.type === "empty") {
                    return `<span class="seat-empty"></span>`;
                  }
                  const seatKey = `${seat.row}-${seat.number}`;
                  const hasFault = showIssues && Boolean(roomIssues[seatKey]);
                  const classes = ["seat"];
                  if (seat.isDbox) classes.push("seat-dbox");
                  if (hasFault) classes.push("seat-fault");

                  return `<span class="${classes.join(" ")}">${seat.number}</span>`;
                })
                .join("");

              return `${sectionIdx > 0 ? `<span class="aisle-space"></span>` : ""}<span class="seat-section">${seatsHtml}</span>`;
            })
            .join("");

          const safeRow = escapeHtml(rowName);
          const rowAisleHtml = layout.rowAisles?.includes(rowName)
            ? `<div class="row-aisle"></div>`
            : "";

          return `
            <div class="seat-row">
              <span class="row-label">${safeRow}</span>
              <div class="row-sections">${sectionsHtml}</div>
              <span class="row-label">${safeRow}</span>
            </div>
            ${rowAisleHtml}
          `;
        })
        .join("");

      const badgeHtml =
        showIssues && damagedCount > 0
          ? `<span class="sala-badge sala-badge-fault">${damagedCount} con falla</span>`
          : "";

      return `
        <section class="sala-page" style="--seat-size: ${seatSizeMm}mm; --seat-font: ${fontSizePt}pt;">
          <header class="page-header">
            <div class="header-left">
              <div class="title-row">
                <h1>${escapeHtml(sala.name)}</h1>
                <span class="sala-cap">${sala.capacity} butacas</span>
                ${badgeHtml}
              </div>
              <div class="doc-subtitle">${safeCineLabel} · Control de Salas (${titleSuffix.toLowerCase()})</div>
            </div>
            <div class="header-right">
              <div class="doc-date"><strong>Fecha:</strong> ${formattedDate}</div>
              ${legendHtml}
            </div>
          </header>

          <div class="map-body">
            <div class="screen-wrap">
              <div class="screen-arc"></div>
              <div class="screen-label">PANTALLA</div>
            </div>

            <div class="seat-grid">
              ${rowsHtml}
            </div>
          </div>

          <footer class="comments-box">
            <div class="comments-title">Comentarios:</div>
            <div class="comment-line"></div>
            <div class="comment-line"></div>
            <div class="comment-line"></div>
          </footer>
        </section>
      `;
    })
    .join("");

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mapas de Salas (${titleSuffix}) - ${safeCineLabel}</title>
  <style>
    @page {
      size: A4 landscape;
      margin: 8mm;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 0;
      font-family: Arial, Helvetica, sans-serif;
      color: #0f172a;
      background-color: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .sala-page {
      width: 100%;
      height: 192mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 1px solid #94a3b8;
      border-radius: 6px;
      padding: 4mm 5mm;
      background: #ffffff;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      overflow: hidden;
    }

    .sala-page:last-child {
      page-break-after: auto;
      break-after: auto;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 10px;
      border-bottom: 1.5px solid #890404;
      padding-bottom: 2.5mm;
      flex-shrink: 0;
    }

    .header-left {
      display: flex;
      flex-direction: column;
      gap: 1mm;
    }

    .title-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .page-header h1 {
      margin: 0;
      font-size: 16pt;
      font-weight: 800;
      color: #890404;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      line-height: 1;
    }

    .sala-cap {
      font-size: 9.5pt;
      color: #475569;
      font-weight: 700;
    }

    .doc-subtitle {
      font-size: 8.5pt;
      color: #64748b;
      font-weight: 600;
    }

    .header-right {
      text-align: right;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 1.5mm;
    }

    .doc-date {
      font-size: 8.5pt;
      color: #334155;
    }

    .legend {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 12px;
      font-size: 8.5pt;
      color: #334155;
    }

    .legend-item {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .legend-box {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 14px;
      height: 14px;
      border-radius: 2px;
      font-size: 8px;
    }

    .legend-normal {
      background: #ffffff;
      border: 1px solid #64748b;
      color: #1e293b;
      font-weight: 500;
    }

    .legend-dbox {
      background: #e2e8f0;
      border: 2.2px solid #000000;
      color: #000000;
      font-weight: 900;
    }

    .legend-fault {
      background: #dc2626;
      border: 1px solid #991b1b;
      color: #ffffff;
      font-weight: 800;
    }

    .sala-badge {
      font-size: 8.5pt;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 4px;
      white-space: nowrap;
    }

    .sala-badge-fault {
      background: #fee2e2;
      color: #991b1b;
      border: 1px solid #fca5a5;
    }

    .map-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 0;
      padding: 2mm 0;
    }

    .screen-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
      margin-bottom: 3mm;
      flex-shrink: 0;
    }

    .screen-arc {
      width: 58%;
      height: 2.5mm;
      border-bottom: 2px solid #64748b;
      border-bottom-left-radius: 50%;
      border-bottom-right-radius: 50%;
      margin-bottom: 1mm;
    }

    .screen-label {
      font-size: 7.5pt;
      font-weight: 800;
      letter-spacing: 2.5px;
      color: #64748b;
    }

    .seat-grid {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1mm;
    }

    .seat-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1.5mm;
    }

    .row-label {
      width: 5.5mm;
      text-align: center;
      font-size: 8.5pt;
      font-weight: 800;
      color: #334155;
      flex-shrink: 0;
    }

    .row-sections {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .seat-section {
      display: inline-flex;
      align-items: center;
      gap: 1mm;
    }

    .aisle-space {
      display: inline-block;
      width: 5mm;
      flex-shrink: 0;
    }

    .row-aisle {
      height: 4.5mm;
    }

    .seat,
    .seat-empty {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--seat-size);
      height: var(--seat-size);
      flex-shrink: 0;
      line-height: 1;
    }

    .seat {
      border-radius: 2.5px;
      border: 1px solid #64748b;
      background-color: #ffffff;
      color: #1e293b;
      font-size: var(--seat-font);
      font-weight: 600;
    }

    .seat-dbox {
      border: 2.2px solid #000000;
      background-color: #e2e8f0;
      color: #000000;
      font-weight: 900;
    }

    .seat-fault {
      background-color: #dc2626;
      border-color: #991b1b;
      color: #ffffff;
      font-weight: 800;
    }

    .seat-dbox.seat-fault {
      background-color: #dc2626;
      border: 2.2px solid #000000;
      color: #ffffff;
      font-weight: 900;
    }

    .comments-box {
      flex-shrink: 0;
      padding-top: 2mm;
      border-top: 1px dashed #cbd5e1;
    }

    .comments-title {
      font-size: 8.5pt;
      font-weight: 700;
      color: #334155;
      margin-bottom: 1mm;
    }

    .comment-line {
      height: 7mm;
      border-bottom: 1px solid #94a3b8;
      width: 100%;
    }

    @media print {
      .sala-page {
        page-break-after: always;
        break-after: page;
        page-break-inside: avoid;
        break-inside: avoid;
      }

      .sala-page:last-child {
        page-break-after: auto;
        break-after: auto;
      }
    }
  </style>
</head>
<body>
  ${salaPagesHtml}
</body>
</html>`;
};

export const getSalasMapsHtmlFilename = (
  cineLabel: string,
  mode: SalasMapHtmlMode,
  generatedAt = new Date()
): string => {
  const cineSlug = sanitizeFileNamePart(cineLabel);
  const modeSlug = mode === "with-issues" ? "con_fallas" : "en_blanco";
  const yyyy = generatedAt.getFullYear();
  const mm = String(generatedAt.getMonth() + 1).padStart(2, "0");
  const dd = String(generatedAt.getDate()).padStart(2, "0");
  return `mapas_salas_${cineSlug}_${modeSlug}_${yyyy}-${mm}-${dd}.html`;
};
