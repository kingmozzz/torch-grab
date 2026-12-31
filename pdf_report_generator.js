/**
 * Torch Grab — Native Zero-Dependency PDF 1.4 Generator
 * Produces print-ready A4 Kenyan CBC Student Report Cards (single & bulk multi-page)
 * and Printable Examination Timetables using Torch Grab's official Navy & Teal identity.
 */

'use strict';

const PAGE_W = 595; // A4 width in pt
const PAGE_H = 842; // A4 height in pt
const MARGIN_X = 36;
const CONTENT_W = PAGE_W - MARGIN_X * 2; // 523 pt

const COLORS = {
  navy: [16 / 255, 36 / 255, 58 / 255],       // #10243A
  navyMid: [30 / 255, 58 / 255, 95 / 255],    // #1E3A5F
  teal: [18 / 255, 143 / 255, 136 / 255],     // #128F88
  tealLight: [236 / 255, 253 / 255, 245 / 255],
  gold: [217 / 255, 155 / 255, 38 / 255],     // #D99B26
  amberBg: [255 / 255, 251 / 255, 235 / 255],
  amberBorder: [217 / 255, 119 / 255, 6 / 255],
  amberText: [146 / 255, 64 / 255, 14 / 255],
  slateBg: [248 / 255, 250 / 255, 252 / 255], // #F8FAFC
  slateLine: [226 / 255, 232 / 255, 240 / 255],// #E2E8F0
  slateBorder: [203 / 255, 213 / 255, 225 / 255],
  textDark: [15 / 255, 23 / 255, 42 / 255],   // #0F172A
  textMuted: [100 / 255, 116 / 255, 139 / 255],// #64748B
  white: [1, 1, 1]
};

function sanitizePdfText(input) {
  return String(input === null || input === undefined ? '' : input)
    .replace(/[\u2014\u2013\u2212]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, '*')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapePdfLiteral(str) {
  return sanitizePdfText(str)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function estimateCharWidth(ch, fontSize, bold) {
  const factor = bold ? 1.06 : 1.0;
  if ('ijlI1.,:;!| '.includes(ch)) return fontSize * 0.28 * factor;
  if ('ftr()[]{}/\\-'.includes(ch)) return fontSize * 0.36 * factor;
  if ('mwMWQG@%'.includes(ch)) return fontSize * 0.82 * factor;
  if (ch >= 'A' && ch <= 'Z') return fontSize * 0.66 * factor;
  return fontSize * 0.53 * factor;
}

function measureTextWidth(text, fontSize, bold = false) {
  const s = sanitizePdfText(text);
  let w = 0;
  for (let i = 0; i < s.length; i++) w += estimateCharWidth(s[i], fontSize, bold);
  return w;
}

function wrapText(text, maxWidthPt, fontSize, bold = false, maxLines = 12) {
  const clean = sanitizePdfText(text);
  if (!clean) return [];
  const words = clean.split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measureTextWidth(candidate, fontSize, bold) <= maxWidthPt) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Hard-split single overlong tokens (e.g. long admission codes)
      if (measureTextWidth(word, fontSize, bold) > maxWidthPt) {
        let part = '';
        for (const ch of word) {
          if (measureTextWidth(part + ch, fontSize, bold) > maxWidthPt && part) {
            lines.push(part);
            part = ch;
          } else {
            part += ch;
          }
        }
        current = part;
      } else {
        current = word;
      }
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (lines.length === maxLines && words.length > 0) {
    const last = lines[maxLines - 1];
    if (measureTextWidth(last, fontSize, bold) > maxWidthPt - 10) {
      lines[maxLines - 1] = last.slice(0, Math.max(1, last.length - 3)) + '...';
    }
  }
  return lines;
}

function rgbStr(rgb) {
  return `${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)}`;
}

class PdfPageCanvas {
  constructor() {
    this.ops = [];
  }

  _y(topY) {
    return PAGE_H - topY;
  }

  fillRect(x, topY, w, h, color) {
    const y = PAGE_H - topY - h;
    this.ops.push(`q ${rgbStr(color)} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f Q`);
  }

  strokeRect(x, topY, w, h, color, lineWidth = 0.75) {
    const y = PAGE_H - topY - h;
    this.ops.push(`q ${lineWidth.toFixed(2)} w ${rgbStr(color)} RG ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S Q`);
  }

  fillAndStrokeRect(x, topY, w, h, fillColor, strokeColor, lineWidth = 0.75) {
    const y = PAGE_H - topY - h;
    this.ops.push(`q ${lineWidth.toFixed(2)} w ${rgbStr(fillColor)} rg ${rgbStr(strokeColor)} RG ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re B Q`);
  }

  drawLine(x1, topY1, x2, topY2, color, lineWidth = 0.6) {
    this.ops.push(`q ${lineWidth.toFixed(2)} w ${rgbStr(color)} RG ${x1.toFixed(2)} ${this._y(topY1).toFixed(2)} m ${x2.toFixed(2)} ${this._y(topY2).toFixed(2)} l S Q`);
  }

  drawText(text, x, topY, { fontSize = 9, bold = false, color = COLORS.textDark, align = 'left', maxWidth = null } = {}) {
    const clean = sanitizePdfText(text);
    if (!clean) return;
    let drawX = x;
    if (align === 'right' && maxWidth !== null) {
      const w = measureTextWidth(clean, fontSize, bold);
      drawX = x + Math.max(0, maxWidth - w);
    } else if (align === 'center' && maxWidth !== null) {
      const w = measureTextWidth(clean, fontSize, bold);
      drawX = x + Math.max(0, (maxWidth - w) / 2);
    }
    const fontKey = bold ? 'F2' : 'F1';
    const baselineY = this._y(topY + fontSize * 0.85);
    this.ops.push(`q BT /${fontKey} ${fontSize.toFixed(1)} Tf ${rgbStr(color)} rg 1 0 0 1 ${drawX.toFixed(2)} ${baselineY.toFixed(2)} Tm (${escapePdfLiteral(clean)}) Tj ET Q`);
  }

  drawWrappedText(text, x, topY, maxWidth, { fontSize = 8.5, lineHeight = 11.5, bold = false, color = COLORS.textDark, maxLines = 8 } = {}) {
    const lines = wrapText(text, maxWidth, fontSize, bold, maxLines);
    let y = topY;
    for (const line of lines) {
      this.drawText(line, x, y, { fontSize, bold, color });
      y += lineHeight;
    }
    return { linesCount: lines.length, endY: y };
  }

  toStreamString() {
    return this.ops.join('\n') + '\n';
  }
}

function assemblePdfDocument(pageCanvases, { title = 'Torch Grab Academic Document', author = 'Torch Grab Education Platform' } = {}) {
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length; // 1-based object id
  };

  // Reserve 1=Catalog, 2=Pages, 3=Helvetica, 4=Helvetica-Bold
  const catalogId = addObj('');
  const pagesId = addObj('');
  const fontRegId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

  const pageIds = [];
  for (const canvas of pageCanvases) {
    const streamStr = canvas.toStreamString();
    const byteLen = Buffer.byteLength(streamStr, 'latin1');
    const contentId = addObj(`<< /Length ${byteLen} >>\nstream\n${streamStr}endstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
      `/Resources << /Font << /F1 ${fontRegId} 0 R /F2 ${fontBoldId} 0 R >> >> ` +
      `/Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  const infoId = addObj(
    `<< /Title (${escapePdfLiteral(title)}) /Author (${escapePdfLiteral(author)}) ` +
    `/Creator (Torch Grab Native PDF Engine) /Producer (Torch Grab) >>`
  );

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  const chunks = [];
  const offsets = [0]; // object 0
  let cursor = 0;

  const pushStr = (s) => {
    const buf = Buffer.from(s, 'latin1');
    chunks.push(buf);
    cursor += buf.length;
  };

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  for (let i = 0; i < objects.length; i++) {
    offsets.push(cursor);
    pushStr(`${i + 1} 0 obj\n${objects[i]}\nendobj\n`);
  }

  const xrefOffset = cursor;
  pushStr(`xref\n0 ${objects.length + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R /Info ${infoId} 0 R >>\n` +
    `startxref\n${xrefOffset}\n%%EOF\n`
  );

  return Buffer.concat(chunks);
}

function formatDateReadable(iso) {
  if (!iso) return '-';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
    return d.toISOString().slice(0, 10);
  } catch (_e) {
    return String(iso).slice(0, 10);
  }
}

function drawTorchGrabHeader(page, { schoolName, schoolSubtitle, docTitle, termLine, statusLabel, statusColor }) {
  // Navy top banner
  page.fillRect(0, 0, PAGE_W, 84, COLORS.navy);
  // Teal accent bar + subtle gold highlight
  page.fillRect(0, 84, PAGE_W, 4, COLORS.teal);
  page.fillRect(0, 88, 120, 2, COLORS.gold);

  // Left monogram badge
  page.fillAndStrokeRect(MARGIN_X, 18, 42, 42, COLORS.teal, COLORS.white, 1.2);
  page.drawText('TG', MARGIN_X, 30, { fontSize: 16, bold: true, color: COLORS.white, align: 'center', maxWidth: 42 });

  // Brand & school title
  const textX = MARGIN_X + 54;
  page.drawText('TORCH GRAB', textX, 16, { fontSize: 9, bold: true, color: [153 / 255, 246 / 255, 228 / 255] });
  page.drawText(schoolName || 'Torch Grab Partner School', textX, 29, { fontSize: 15, bold: true, color: COLORS.white });
  page.drawText(schoolSubtitle || docTitle, textX, 49, { fontSize: 8.5, bold: false, color: [203 / 255, 213 / 255, 225 / 255] });

  // Right side: Term & official status pill
  const rightX = PAGE_W - MARGIN_X - 168;
  page.drawText(termLine || '', rightX, 18, { fontSize: 9.5, bold: true, color: COLORS.white, align: 'right', maxWidth: 168 });
  page.fillRect(rightX, 36, 168, 22, statusColor || COLORS.teal);
  page.drawText(statusLabel || 'DRAFT REPORT', rightX, 42, { fontSize: 7.8, bold: true, color: COLORS.white, align: 'center', maxWidth: 168 });
  page.drawText('Kenyan CBC Education Platform', rightX, 64, { fontSize: 7.5, color: [148 / 255, 163 / 255, 184 / 255], align: 'right', maxWidth: 168 });
}

function drawFooter(page, pageNum, totalPages, leftNote = '') {
  const y = PAGE_H - 30;
  page.drawLine(MARGIN_X, y - 6, PAGE_W - MARGIN_X, y - 6, COLORS.slateLine, 0.7);
  page.drawText(
    leftNote || 'Torch Grab Education Platform  |  Support: torchgrabservice@gmail.com  |  UK & Kenya',
    MARGIN_X, y, { fontSize: 7.2, color: COLORS.textMuted }
  );
  page.drawText(
    `Page ${pageNum} of ${totalPages}`,
    PAGE_W - MARGIN_X - 90, y, { fontSize: 7.5, bold: true, color: COLORS.navyMid, align: 'right', maxWidth: 90 }
  );
}

function renderReportCardPages(rc, schoolInfo = {}) {
  const pages = [];
  let page = new PdfPageCanvas();
  pages.push(page);

  const isPublished = rc.status === 'published';
  const isApproved = rc.status === 'approved';
  const statusLabel = isPublished
    ? 'OFFICIAL PUBLISHED REPORT'
    : (isApproved ? 'APPROVED (NOT YET PUBLISHED)' : 'DRAFT - NOT OFFICIALLY APPROVED');
  const statusColor = isPublished ? COLORS.teal : (isApproved ? COLORS.navyMid : COLORS.amberBorder);

  const schoolName = rc.schoolName || schoolInfo.name || 'Registered School';
  const idBits = [schoolInfo.county, schoolInfo.knecCode ? `KNEC: ${schoolInfo.knecCode}` : '', 'OFFICIAL STUDENT REPORT CARD'].filter(Boolean);
  const schoolSubtitle = idBits.join('  |  ');

  const startHeader = (p, isCont = false) => {
    drawTorchGrabHeader(p, {
      schoolName,
      schoolSubtitle: isCont ? `${schoolSubtitle} (Continued)` : schoolSubtitle,
      docTitle: 'OFFICIAL STUDENT REPORT CARD',
      termLine: `${rc.academicTerm || 'Term 1'}  |  ${rc.academicYear || new Date().getFullYear()}`,
      statusLabel,
      statusColor
    });
  };

  startHeader(page, false);
  let y = 102;

  // Incomplete warning banner if applicable
  if (rc.completenessStatus !== 'complete') {
    const missing = Array.isArray(rc.missingItems) ? rc.missingItems : [];
    const noteText = missing.length > 0
      ? `INCOMPLETE ACADEMIC RECORD: ${missing.slice(0, 3).map(m => m.reason || m.subject || 'Missing record').join(' ; ')}`
      : 'INCOMPLETE ACADEMIC RECORD: Required approved assessment records are missing. Cannot be treated as a complete official report.';
    const lines = wrapText(noteText, CONTENT_W - 20, 7.8, false, 3);
    const boxH = 14 + lines.length * 10.5;
    page.fillAndStrokeRect(MARGIN_X, y, CONTENT_W, boxH, COLORS.amberBg, COLORS.amberBorder, 0.9);
    page.drawWrappedText(noteText, MARGIN_X + 10, y + 6, CONTENT_W - 20, { fontSize: 7.8, lineHeight: 10.5, bold: true, color: COLORS.amberText, maxLines: 3 });
    y += boxH + 8;
  }

  // Student Information Card
  const infoH = 66;
  page.fillAndStrokeRect(MARGIN_X, y, CONTENT_W, infoH, COLORS.slateBg, COLORS.slateBorder, 0.8);
  const colMid = MARGIN_X + Math.floor(CONTENT_W / 2) + 8;
  page.drawLine(colMid - 10, y + 8, colMid - 10, y + infoH - 8, COLORS.slateLine, 0.6);

  const stageLabel = rc.educationStage ? ` (${rc.educationStage})` : '';
  const pathwayLine = rc.pathway ? `  |  Pathway: ${rc.pathway}` : '';

  const drawKv = (x, rowY, label, val) => {
    page.drawText(`${label}:`, x, rowY, { fontSize: 7.8, bold: true, color: COLORS.textMuted });
    page.drawText(val || '-', x + 84, rowY, { fontSize: 8.6, bold: true, color: COLORS.textDark });
  };

  drawKv(MARGIN_X + 10, y + 10, 'Student Name', rc.studentName);
  drawKv(MARGIN_X + 10, y + 27, 'Admission No.', rc.admissionNumber || '-');
  drawKv(MARGIN_X + 10, y + 44, 'Class', rc.className || 'Assigned Class');

  drawKv(colMid, y + 10, 'Grade & Stage', `${rc.grade || '-'}${stageLabel}`);
  drawKv(colMid, y + 27, 'Academic Period', `${rc.academicTerm} ${rc.academicYear}${pathwayLine}`);
  drawKv(colMid, y + 44, 'Report Status', rc.completenessStatus === 'complete' ? 'Complete Verified Records' : 'Incomplete / Pending Marks');

  y += infoH + 10;

  // 4 KPI Summary Boxes
  const kpiGap = 8;
  const kpiW = (CONTENT_W - kpiGap * 3) / 4;
  const kpiH = 44;
  const att = rc.attendanceSummary || {};
  const attText = att.recorded ? `${att.daysPresent}/${att.totalSchoolDays} days` : 'Not recorded';

  const kpis = [
    { label: 'OVERALL AVERAGE', value: rc.overallAverage !== null && rc.overallAverage !== undefined ? `${rc.overallAverage}%` : 'N/A', accent: COLORS.navy },
    { label: 'PERFORMANCE BAND', value: rc.overallPerformanceCode ? `${rc.overallPerformanceCode} (${rc.overallPerformanceLabel || ''})`.slice(0, 22) : 'N/A', accent: COLORS.teal },
    { label: 'TOTAL MARKS', value: rc.totalMaxMarks ? `${rc.totalMarksObtained} / ${rc.totalMaxMarks}` : 'N/A', accent: COLORS.navyMid },
    { label: 'ATTENDANCE', value: attText, accent: COLORS.textMuted }
  ];

  kpis.forEach((k, idx) => {
    const kx = MARGIN_X + idx * (kpiW + kpiGap);
    page.fillAndStrokeRect(kx, y, kpiW, kpiH, COLORS.white, COLORS.slateBorder, 0.7);
    page.fillRect(kx, y, kpiW, 3, k.accent);
    page.drawText(k.label, kx + 7, y + 9, { fontSize: 6.8, bold: true, color: COLORS.textMuted });
    page.drawText(k.value, kx + 7, y + 23, { fontSize: 10.2, bold: true, color: COLORS.textDark });
  });

  y += kpiH + 12;

  // Academic Performance Table
  page.drawText('ACADEMIC PERFORMANCE SUMMARY', MARGIN_X, y, { fontSize: 9.5, bold: true, color: COLORS.navy });
  const polSnap = rc.gradingPolicySnapshot || {};
  const weightNote = polSnap.caWeight !== undefined
    ? `School Policy Weighting: ${Math.round(Number(polSnap.caWeight) * 100)}% Continuous Assessment / ${Math.round(Number(polSnap.examWeight) * 100)}% Examination`
    : 'Values calculated from Head Teacher approved examination records';
  page.drawText(weightNote, MARGIN_X + 180, y + 1, { fontSize: 7.4, color: COLORS.textMuted, align: 'right', maxWidth: CONTENT_W - 180 });
  y += 15;

  const cols = [
    { label: 'Subject / Learning Area', w: 128, align: 'left' },
    { label: 'CA %', w: 42, align: 'center' },
    { label: 'Exam %', w: 46, align: 'center' },
    { label: 'Final %', w: 48, align: 'center' },
    { label: 'Marks', w: 60, align: 'center' },
    { label: 'Band', w: 44, align: 'center' },
    { label: 'Teacher Observations', w: 155, align: 'left' }
  ];

  const drawTableHeader = (p, topY) => {
    p.fillRect(MARGIN_X, topY, CONTENT_W, 20, COLORS.navy);
    let cx = MARGIN_X;
    for (const c of cols) {
      p.drawText(c.label, cx + 4, topY + 6, { fontSize: 7.5, bold: true, color: COLORS.white, align: c.align, maxWidth: c.w - 8 });
      cx += c.w;
    }
    return topY + 20;
  };

  y = drawTableHeader(page, y);

  const subjects = Array.isArray(rc.subjects) ? rc.subjects : [];
  if (subjects.length === 0) {
    page.fillAndStrokeRect(MARGIN_X, y, CONTENT_W, 24, COLORS.slateBg, COLORS.slateLine, 0.6);
    page.drawText('No approved examination records are available for this academic term.', MARGIN_X + 10, y + 8, { fontSize: 8.3, color: COLORS.textMuted });
    y += 24;
  } else {
    subjects.forEach((s, idx) => {
      const subjLines = wrapText(s.subject || '-', cols[0].w - 8, 8.1, true, 2);
      const commentSrc = s.teacherComment || (s.performanceDescriptor ? s.performanceDescriptor : (s.status || '-'));
      const commentLines = wrapText(commentSrc, cols[6].w - 8, 7.5, false, 3);
      const lineCount = Math.max(1, subjLines.length, commentLines.length);
      const rowH = Math.max(20, 8 + lineCount * 10);

      if (y + rowH > PAGE_H - 95) {
        page = new PdfPageCanvas();
        pages.push(page);
        startHeader(page, true);
        y = drawTableHeader(page, 102);
      }

      const bg = idx % 2 === 1 ? COLORS.slateBg : COLORS.white;
      page.fillRect(MARGIN_X, y, CONTENT_W, rowH, bg);
      page.drawLine(MARGIN_X, y + rowH, MARGIN_X + CONTENT_W, y + rowH, COLORS.slateLine, 0.5);

      let cx = MARGIN_X;
      // Subject
      subjLines.forEach((ln, li) => {
        page.drawText(ln, cx + 4, y + 5 + li * 10, { fontSize: 8.1, bold: true, color: COLORS.textDark });
      });
      cx += cols[0].w;

      // CA %
      page.drawText(s.caAverage !== null && s.caAverage !== undefined ? `${s.caAverage}%` : '-', cx + 2, y + 6, { fontSize: 8, align: 'center', maxWidth: cols[1].w - 4 });
      cx += cols[1].w;

      // Exam %
      page.drawText(s.examAverage !== null && s.examAverage !== undefined ? `${s.examAverage}%` : '-', cx + 2, y + 6, { fontSize: 8, align: 'center', maxWidth: cols[2].w - 4 });
      cx += cols[2].w;

      // Final %
      const finalTxt = s.finalPercentage !== null && s.finalPercentage !== undefined ? `${s.finalPercentage}%` : (s.status || '-');
      page.drawText(finalTxt, cx + 2, y + 6, { fontSize: 8.2, bold: true, color: COLORS.navy, align: 'center', maxWidth: cols[3].w - 4 });
      cx += cols[3].w;

      // Marks
      const marksTxt = s.maxMarks ? `${s.marksObtained}/${s.maxMarks}` : '-';
      page.drawText(marksTxt, cx + 2, y + 6, { fontSize: 7.8, align: 'center', maxWidth: cols[4].w - 4 });
      cx += cols[4].w;

      // Band
      page.drawText(s.performanceLevelCode || '-', cx + 2, y + 6, { fontSize: 8, bold: true, color: COLORS.teal, align: 'center', maxWidth: cols[5].w - 4 });
      cx += cols[5].w;

      // Comment
      commentLines.forEach((ln, li) => {
        page.drawText(ln, cx + 4, y + 5 + li * 9.5, { fontSize: 7.4, color: COLORS.textMuted });
      });

      y += rowH;
    });
  }

  // Border around full table bottom
  page.drawLine(MARGIN_X, y, MARGIN_X + CONTENT_W, y, COLORS.navy, 0.9);
  y += 12;

  // Ensure enough room for Strengths/Improvements + Comments + Signatures (~230 pt), otherwise new clean page
  if (y > PAGE_H - 255) {
    page = new PdfPageCanvas();
    pages.push(page);
    startHeader(page, true);
    y = 104;
  }

  // Strengths & Areas Requiring Improvement (2 side-by-side boxes)
  const halfW = (CONTENT_W - 10) / 2;
  const strengthsList = Array.isArray(rc.strengths) && rc.strengths.length > 0
    ? rc.strengths.join(' | ')
    : 'Consistent participation across assigned learning areas.';
  const improveList = Array.isArray(rc.improvementAreas) && rc.improvementAreas.length > 0
    ? rc.improvementAreas.join(' | ')
    : 'Continue targeted CBC competency revision and homework completion.';

  const sLines = wrapText(strengthsList, halfW - 16, 7.8, false, 4);
  const iLines = wrapText(improveList, halfW - 16, 7.8, false, 4);
  const pairH = Math.max(44, 22 + Math.max(sLines.length, iLines.length) * 10.5);

  page.fillAndStrokeRect(MARGIN_X, y, halfW, pairH, COLORS.tealLight, COLORS.teal, 0.6);
  page.drawText('AREAS OF STRENGTH', MARGIN_X + 8, y + 7, { fontSize: 7.5, bold: true, color: COLORS.teal });
  page.drawWrappedText(strengthsList, MARGIN_X + 8, y + 19, halfW - 16, { fontSize: 7.8, lineHeight: 10.5, color: COLORS.textDark, maxLines: 4 });

  const rightBoxX = MARGIN_X + halfW + 10;
  page.fillAndStrokeRect(rightBoxX, y, halfW, pairH, COLORS.slateBg, COLORS.slateBorder, 0.6);
  page.drawText('AREAS REQUIRING IMPROVEMENT', rightBoxX + 8, y + 7, { fontSize: 7.5, bold: true, color: COLORS.navyMid });
  page.drawWrappedText(improveList, rightBoxX + 8, y + 19, halfW - 16, { fontSize: 7.8, lineHeight: 10.5, color: COLORS.textDark, maxLines: 4 });

  y += pairH + 10;

  // Teacher, Head Teacher & Next Steps Boxes
  const commentBlocks = [
    { title: "CLASS TEACHER'S OVERALL COMMENT", body: rc.teacherOverallComment || 'No overall class teacher comment recorded.' },
    { title: "HEAD TEACHER'S COMMENT", body: rc.headteacherComment || 'No Head Teacher comment recorded.' },
    { title: 'NEXT STEPS FOR LEARNING', body: rc.nextSteps || 'Maintain regular revision and attendance.' }
  ];

  for (const blk of commentBlocks) {
    const bLines = wrapText(blk.body, CONTENT_W - 16, 8, false, 3);
    const bh = Math.max(32, 18 + bLines.length * 10.5);
    if (y + bh > PAGE_H - 115) {
      page = new PdfPageCanvas();
      pages.push(page);
      startHeader(page, true);
      y = 104;
    }
    page.fillAndStrokeRect(MARGIN_X, y, CONTENT_W, bh, COLORS.white, COLORS.slateBorder, 0.65);
    page.drawText(blk.title, MARGIN_X + 8, y + 5, { fontSize: 7.2, bold: true, color: COLORS.navy });
    page.drawWrappedText(blk.body, MARGIN_X + 8, y + 16, CONTENT_W - 16, { fontSize: 8, lineHeight: 10.5, color: COLORS.textDark, maxLines: 3 });
    y += bh + 6;
  }

  y += 4;
  // Grading Scale Note (explicitly states school-configured bands)
  const bands = Array.isArray(polSnap.performanceBands) ? polSnap.performanceBands : [];
  const scaleText = bands.length > 0
    ? `School-Configured Performance Scale: ${bands.map(b => `${b.code} (${b.min}%+: ${b.label})`).join('  |  ')}`
    : 'Performance bands reflect school-configured assessment thresholds.';
  page.drawWrappedText(scaleText, MARGIN_X, y, CONTENT_W, { fontSize: 7, lineHeight: 9.5, color: COLORS.textMuted, maxLines: 2 });
  y += 22;

  // Official Signatures & Acknowledgements (NEVER fabricates signatures!)
  if (y > PAGE_H - 85) {
    page = new PdfPageCanvas();
    pages.push(page);
    startHeader(page, true);
    y = 110;
  }

  const sigW = (CONTENT_W - 20) / 3;
  const sigTop = y;
  const sigLabels = [
    {
      title: 'Class Teacher Signature',
      sub: 'Signature & Date'
    },
    {
      title: 'Head Teacher Approval',
      sub: rc.approvedAt
        ? `Verified: ${rc.approvedByName || 'Head Teacher'} (${formatDateReadable(rc.approvedAt)})`
        : 'Pending official Head Teacher approval'
    },
    {
      title: 'Parent / Guardian Acknowledgement',
      sub: 'Signature & Date'
    }
  ];

  sigLabels.forEach((s, idx) => {
    const sx = MARGIN_X + idx * (sigW + 10);
    page.drawText(s.title, sx, sigTop, { fontSize: 7.5, bold: true, color: COLORS.navy });
    page.drawLine(sx, sigTop + 26, sx + sigW, sigTop + 26, COLORS.slateBorder, 0.8);
    page.drawText(s.sub, sx, sigTop + 30, { fontSize: 6.9, color: idx === 1 && rc.approvedAt ? COLORS.teal : COLORS.textMuted });
  });

  return pages;
}

function generateReportCardPdfBuffer(reportCard, schoolInfo = {}) {
  const pages = renderReportCardPages(reportCard, schoolInfo);
  pages.forEach((p, idx) => drawFooter(p, idx + 1, pages.length));
  return assemblePdfDocument(pages, {
    title: `${reportCard.studentName} - ${reportCard.academicTerm} ${reportCard.academicYear} Report Card`
  });
}

function generateBulkReportCardsPdfBuffer(reportCards = [], schoolInfo = {}) {
  const allPages = [];
  for (const rc of reportCards) {
    const stuPages = renderReportCardPages(rc, schoolInfo);
    for (const p of stuPages) allPages.push(p);
  }
  if (allPages.length === 0) {
    const p = new PdfPageCanvas();
    drawTorchGrabHeader(p, {
      schoolName: schoolInfo.name || 'Torch Grab School',
      schoolSubtitle: 'BULK STUDENT REPORT CARDS',
      termLine: '',
      statusLabel: 'NO RECORDS',
      statusColor: COLORS.textMuted
    });
    p.drawText('No report cards matched the selected class or term filters.', MARGIN_X, 130, { fontSize: 10, color: COLORS.textMuted });
    allPages.push(p);
  }
  allPages.forEach((p, idx) => drawFooter(p, idx + 1, allPages.length));
  return assemblePdfDocument(allPages, {
    title: `${schoolInfo.name || 'Torch Grab'} - Class Report Cards Bundle`
  });
}

function generateTimetablePdfBuffer(examinations = [], schoolInfo = {}, filters = {}) {
  const activeExams = examinations.filter(e => e.status !== 'cancelled');
  const pages = [];
  let page = new PdfPageCanvas();
  pages.push(page);

  const termLine = `${filters.academicTerm || 'All Terms'}  |  ${filters.academicYear || new Date().getFullYear()}`;
  const drawHead = (p, isCont = false) => {
    drawTorchGrabHeader(p, {
      schoolName: schoolInfo.name || 'Torch Grab Partner School',
      schoolSubtitle: isCont ? 'OFFICIAL EXAMINATION TIMETABLE (Continued)' : 'OFFICIAL EXAMINATION TIMETABLE',
      termLine,
      statusLabel: `${activeExams.length} SCHEDULED PAPER(S)`,
      statusColor: COLORS.teal
    });
  };

  drawHead(page, false);
  let y = 104;

  const cols = [
    { label: 'Date', w: 64, align: 'left' },
    { label: 'Time', w: 68, align: 'center' },
    { label: 'Examination', w: 122, align: 'left' },
    { label: 'Grade / Class', w: 94, align: 'left' },
    { label: 'Subject', w: 80, align: 'left' },
    { label: 'Venue / Teacher', w: 95, align: 'left' }
  ];

  const drawTblHead = (p, topY) => {
    p.fillRect(MARGIN_X, topY, CONTENT_W, 20, COLORS.navy);
    let cx = MARGIN_X;
    for (const c of cols) {
      p.drawText(c.label, cx + 4, topY + 6, { fontSize: 7.5, bold: true, color: COLORS.white, align: c.align, maxWidth: c.w - 8 });
      cx += c.w;
    }
    return topY + 20;
  };

  y = drawTblHead(page, y);

  if (activeExams.length === 0) {
    page.fillAndStrokeRect(MARGIN_X, y, CONTENT_W, 28, COLORS.slateBg, COLORS.slateLine, 0.6);
    page.drawText('No scheduled examinations match the selected filters.', MARGIN_X + 10, y + 10, { fontSize: 8.5, color: COLORS.textMuted });
  } else {
    activeExams.forEach((ex, idx) => {
      const nameLines = wrapText(ex.name, cols[2].w - 8, 7.8, true, 2);
      const clsLines = wrapText(`${ex.grade} - ${ex.className}`, cols[3].w - 8, 7.6, false, 2);
      const venLines = wrapText([ex.venue, ex.assignedTeacherName].filter(Boolean).join(' / ') || '-', cols[5].w - 8, 7.4, false, 2);
      const rowH = Math.max(22, 8 + Math.max(nameLines.length, clsLines.length, venLines.length) * 10);

      if (y + rowH > PAGE_H - 60) {
        page = new PdfPageCanvas();
        pages.push(page);
        drawHead(page, true);
        y = drawTblHead(page, 104);
      }

      page.fillRect(MARGIN_X, y, CONTENT_W, rowH, idx % 2 === 1 ? COLORS.slateBg : COLORS.white);
      page.drawLine(MARGIN_X, y + rowH, MARGIN_X + CONTENT_W, y + rowH, COLORS.slateLine, 0.5);

      let cx = MARGIN_X;
      page.drawText(ex.scheduleDate || ex.startDate || '-', cx + 4, y + 6, { fontSize: 7.8, bold: true });
      cx += cols[0].w;
      page.drawText(ex.startTime && ex.endTime ? `${ex.startTime}-${ex.endTime}` : 'TBA', cx + 2, y + 6, { fontSize: 7.6, align: 'center', maxWidth: cols[1].w - 4 });
      cx += cols[1].w;
      nameLines.forEach((ln, li) => page.drawText(ln, cx + 4, y + 5 + li * 10, { fontSize: 7.8, bold: true, color: COLORS.navy }));
      cx += cols[2].w;
      clsLines.forEach((ln, li) => page.drawText(ln, cx + 4, y + 5 + li * 10, { fontSize: 7.6, color: COLORS.textDark }));
      cx += cols[3].w;
      page.drawText(ex.subject || '-', cx + 4, y + 6, { fontSize: 7.8, color: COLORS.teal, bold: true });
      cx += cols[4].w;
      venLines.forEach((ln, li) => page.drawText(ln, cx + 4, y + 5 + li * 10, { fontSize: 7.4, color: COLORS.textMuted }));
      y += rowH;
    });
  }

  pages.forEach((p, idx) => drawFooter(p, idx + 1, pages.length));
  return assemblePdfDocument(pages, {
    title: `${schoolInfo.name || 'Torch Grab'} - Examination Timetable`
  });
}

module.exports = {
  generateReportCardPdfBuffer,
  generateBulkReportCardsPdfBuffer,
  generateTimetablePdfBuffer
};
