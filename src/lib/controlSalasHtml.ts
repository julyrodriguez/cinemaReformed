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

  const salaCardsHtml = salas
    .map((sala) => {
      const { layout, issues } = sala;
      const roomIssues = issues || {};
      const damagedCount = Object.keys(roomIssues).length;

      const maxCol = Math.max(1, layout.maxCol || 1);
      const validAisles = (layout.aisles || [])
        .filter((a) => Number.isFinite(a) && a > 0 && a < maxCol)
        .sort((a, b) => a - b);

      // Compute seat size in mm so even wide rooms fit cleanly inside a half-A4 column (~90mm inner width)
      const innerWidthMm = 90.0;
      const rowLabelsMm = 6.0;
      const aislesMm = validAisles.length * 2.0;
      const gapsMm = Math.max(0, maxCol - 1) * 0.35;
      const availableForSeatsMm = Math.max(20, innerWidthMm - rowLabelsMm - aislesMm - gapsMm);
      const seatSizeMm = Number(Math.min(3.55, Math.max(2.2, availableForSeatsMm / maxCol)).toFixed(2));
      const fontSizePt = seatSizeMm >= 3.1 ? 6.0 : seatSizeMm >= 2.6 ? 5.2 : 4.6;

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
        <section class="sala-card" style="--seat-size: ${seatSizeMm}mm; --seat-font: ${fontSizePt}pt;">
          <div class="sala-header">
            <div class="sala-title-group">
              <h2>${escapeHtml(sala.name)}</h2>
              <span class="sala-cap">${sala.capacity} butacas</span>
            </div>
            ${badgeHtml}
          </div>

          <div class="screen-wrap">
            <div class="screen-arc"></div>
            <div class="screen-label">PANTALLA</div>
          </div>

          <div class="seat-grid">
            ${rowsHtml}
          </div>

          <div class="comments-box">
            <div class="comments-title">Comentarios:</div>
            <div class="comment-line"></div>
            <div class="comment-line"></div>
            <div class="comment-line"></div>
          </div>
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
      size: A4 portrait;
      margin: 7mm;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 12px;
      font-family: Arial, Helvetica, sans-serif;
      color: #0f172a;
      background-color: #f1f5f9;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .toolbar {
      max-width: 196mm;
      margin: 0 auto 10px auto;
      padding: 8px 12px;
      background: #0f172a;
      color: #ffffff;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-size: 12px;
    }

    .toolbar-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .toolbar-info strong {
      font-size: 13px;
    }

    .toolbar-info span {
      color: #cbd5e1;
      font-size: 11px;
    }

    .print-btn {
      background: #dc2626;
      color: #ffffff;
      border: none;
      border-radius: 6px;
      padding: 8px 14px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }

    .print-btn:hover {
      background: #b91c1c;
    }

    .sheet {
      max-width: 196mm;
      margin: 0 auto;
      background: #ffffff;
      padding: 4mm;
      border-radius: 6px;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.08);
    }

    .doc-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 8px;
      border-bottom: 1.5px solid #890404;
      padding-bottom: 4px;
      margin-bottom: 5mm;
    }

    .doc-header h1 {
      margin: 0;
      font-size: 13pt;
      color: #890404;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .doc-subtitle {
      margin: 1px 0 0 0;
      font-size: 8pt;
      color: #475569;
    }

    .doc-meta {
      text-align: right;
      font-size: 7.5pt;
      color: #334155;
      line-height: 1.35;
    }

    .legend {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 3px;
      font-size: 7.5pt;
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
      width: 12px;
      height: 12px;
      border-radius: 2px;
      font-size: 7px;
    }

    .legend-normal {
      background: #ffffff;
      border: 0.8px solid #64748b;
      color: #1e293b;
      font-weight: 500;
    }

    .legend-dbox {
      background: #e2e8f0;
      border: 1.8px solid #000000;
      color: #000000;
      font-weight: 900;
    }

    .legend-fault {
      background: #dc2626;
      border: 1px solid #991b1b;
      color: #ffffff;
      font-weight: 800;
    }

    .salas-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 4.5mm;
      align-items: start;
    }

    .sala-card {
      border: 1px solid #94a3b8;
      border-radius: 5px;
      padding: 2.5mm 2.2mm 2.5mm 2.2mm;
      background: #ffffff;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .sala-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 1.5mm;
      margin-bottom: 2mm;
    }

    .sala-title-group {
      display: flex;
      align-items: baseline;
      gap: 6px;
    }

    .sala-header h2 {
      margin: 0;
      font-size: 10pt;
      font-weight: 800;
      color: #0f172a;
    }

    .sala-cap {
      font-size: 7pt;
      color: #64748b;
      font-weight: 600;
    }

    .sala-badge {
      font-size: 7pt;
      font-weight: 800;
      padding: 1px 5px;
      border-radius: 3px;
      white-space: nowrap;
    }

    .sala-badge-fault {
      background: #fee2e2;
      color: #991b1b;
      border: 1px solid #fca5a5;
    }

    .screen-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-bottom: 2mm;
    }

    .screen-arc {
      width: 66%;
      height: 1.6mm;
      border-bottom: 1.5px solid #64748b;
      border-bottom-left-radius: 50%;
      border-bottom-right-radius: 50%;
      margin-bottom: 1px;
    }

    .screen-label {
      font-size: 5.5pt;
      font-weight: 800;
      letter-spacing: 1.4px;
      color: #64748b;
    }

    .seat-grid {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.45mm;
    }

    .seat-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.6mm;
    }

    .row-label {
      width: 2.6mm;
      text-align: center;
      font-size: 5.8pt;
      font-weight: 800;
      color: #475569;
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
      gap: 0.35mm;
    }

    .aisle-space {
      display: inline-block;
      width: 2mm;
      flex-shrink: 0;
    }

    .row-aisle {
      height: 2mm;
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
      border-radius: 1.5px;
      border: 0.7px solid #64748b;
      background-color: #ffffff;
      color: #1e293b;
      font-size: var(--seat-font);
      font-weight: 500;
    }

    .seat-dbox {
      border: 1.7px solid #000000;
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
      border: 1.7px solid #000000;
      color: #ffffff;
      font-weight: 900;
    }

    .comments-box {
      margin-top: 2.8mm;
      padding-top: 1.5mm;
      border-top: 0.7px dashed #cbd5e1;
    }

    .comments-title {
      font-size: 6.8pt;
      font-weight: 700;
      color: #475569;
      margin-bottom: 0.5mm;
    }

    .comment-line {
      height: 4.6mm;
      border-bottom: 0.75px solid #94a3b8;
      width: 100%;
    }

    @media print {
      body {
        background: #ffffff;
        padding: 0;
      }

      .no-print {
        display: none !important;
      }

      .sheet {
        max-width: none;
        padding: 0;
        border-radius: 0;
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar no-print">
    <div class="toolbar-info">
      <strong>Mapas de Salas (${titleSuffix}) — ${safeCineLabel}</strong>
      <span>Podés imprimir directamente esta hoja para recorrer el cine y marcar butacas a mano.</span>
    </div>
    <button type="button" class="print-btn" onclick="window.print()">Imprimir / Guardar PDF</button>
  </div>

  <main class="sheet">
    <header class="doc-header">
      <div>
        <h1>Mapas de Salas — ${safeCineLabel}</h1>
        <p class="doc-subtitle">Control de Salas · Planilla de recorrido (${titleSuffix.toLowerCase()})</p>
      </div>
      <div class="doc-meta">
        <div><strong>Fecha:</strong> ${formattedDate} &nbsp;|&nbsp; <strong>Salas:</strong> ${salas.length}</div>
        <div class="legend">
          <span class="legend-item"><span class="legend-box legend-normal">1</span> Normal</span>
          <span class="legend-item"><span class="legend-box legend-dbox">1</span> <strong>D-BOX</strong></span>
          ${
            showIssues
              ? `<span class="legend-item"><span class="legend-box legend-fault">1</span> Con falla</span>`
              : ""
          }
        </div>
      </div>
    </header>

    <div class="salas-grid">
      ${salaCardsHtml}
    </div>
  </main>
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
