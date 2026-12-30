import { jsPDF } from 'jspdf';
import type { AgeGroupId, DiagnosisOutput } from '../data/poultryKnowledgeBase';

export interface PrintableReportData {
  ageLabel: string;
  ageGroup: AgeGroupId;
  notes: string;
  symptomLabels: string[];
  result: DiagnosisOutput;
  generatedAt: Date;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveSafeImageUrl(rawUrl?: string): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('data:image/')) return trimmed;
  if (typeof window !== 'undefined') {
    try {
      const parsed = new URL(trimmed, window.location.origin);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
    } catch {
      return null;
    }
  }
  return null;
}

async function loadImageAsJpegDataUrl(rawUrl?: string): Promise<string | null> {
  const safeUrl = resolveSafeImageUrl(rawUrl);
  if (!safeUrl || typeof document === 'undefined') return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 600);

    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const maxW = 480;
        const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };

    img.src = safeUrl;
  });
}

export function buildPlainTextDiagnosisReport(data: PrintableReportData): string {
  const top = data.result.topMatch;
  if (!top) return '';

  const lines: string[] = [
    'CLUCKWISE — POULTRY DISEASE DIAGNOSIS REPORT',
    `Date: ${data.generatedAt.toLocaleString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })}`,
    `Chicken Age Group: ${data.ageLabel}`,
    ...(data.notes.trim() ? [`Notes: ${data.notes.trim()}`] : []),
    '',
    `PRIMARY RESULT: ${top.disease.name} (${top.disease.causeType})`,
    `Match Type: ${
      data.result.isExactRuleMatch && top.fullRuleCount > 0
        ? 'Most Likely Disease (Full Rule Match)'
        : 'Closest Possible Match (Partial Symptoms)'
    }`,
    `Symptom Match: ${top.matchPercent}% (${top.matchedSymptomCount} of ${top.totalDiseaseSymptoms} known symptoms)`,
    `Summary: ${top.disease.summary}`,
    '',
    'SELECTED SYMPTOMS:',
    ...data.symptomLabels.map((s) => `- ${s}`),
    '',
    'RECOMMENDED ACTIONS:',
    ...top.disease.actions.map((a, i) => `${i + 1}. ${a}`),
  ];

  if (data.result.alternatives.length > 0) {
    lines.push('', 'OTHER POSSIBLE DISEASES:');
    for (const [idx, alt] of data.result.alternatives.entries()) {
      lines.push(
        `#${idx + 2} ${alt.disease.name} (${alt.disease.causeType}) — ${alt.matchPercent}% match (${alt.matchedSymptomCount}/${alt.totalDiseaseSymptoms} signs)`
      );
    }
  }

  lines.push(
    '',
    'Note: CluckWise provides rule-based guidance from poultry references. Consult a licensed veterinarian for severe outbreaks.'
  );

  return lines.join('\n');
}

export async function downloadDiagnosisReportPdf(data: PrintableReportData): Promise<void> {
  const top = data.result.topMatch;
  if (!top) return;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 16;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = 16;
    }
  };

  const formattedDate = data.generatedAt.toLocaleString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // Header band
  doc.setFillColor(19, 63, 41);
  doc.roundedRect(margin, y, contentWidth, 20, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('CluckWise — Chicken Disease Diagnosis Report', margin + 5, y + 8.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(214, 230, 220);
  doc.text(`Generated: ${formattedDate}   |   Age Group: ${data.ageLabel}`, margin + 5, y + 15);
  y += 26;

  // Optional note
  if (data.notes.trim()) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const noteLines = doc.splitTextToSize(`Flock / Coop Note: ${data.notes.trim()}`, contentWidth - 8);
    const boxH = noteLines.length * 5 + 6;
    ensureSpace(boxH + 4);
    doc.setFillColor(247, 250, 248);
    doc.setDrawColor(220, 228, 222);
    doc.roundedRect(margin, y, contentWidth, boxH, 2.5, 2.5, 'FD');
    doc.setTextColor(20, 35, 27);
    doc.text(noteLines, margin + 4, y + 6);
    y += boxH + 5;
  }

  // Primary disease summary card
  const matchTypeLabel =
    data.result.isExactRuleMatch && top.fullRuleCount > 0
      ? 'Most Likely Disease (Full Rule Match)'
      : 'Closest Possible Match (Partial Symptoms)';

  const diseaseImgDataUrl = await loadImageAsJpegDataUrl(top.disease.image);
  const imgBoxW = diseaseImgDataUrl ? 42 : 0;
  const imgGap = diseaseImgDataUrl ? 5 : 0;
  const heroTextWidth = contentWidth - 10 - imgBoxW - imgGap;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const summaryLines = doc.splitTextToSize(top.disease.summary, heroTextWidth);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  const titleLines = doc.splitTextToSize(top.disease.name, heroTextWidth);

  const heroContentHeight =
    7 + titleLines.length * 6.5 + 3 + summaryLines.length * 4.8 + 14;
  const heroBoxHeight = Math.max(diseaseImgDataUrl ? 42 : 34, heroContentHeight + 6);

  ensureSpace(heroBoxHeight + 6);
  doc.setFillColor(238, 246, 240);
  doc.setDrawColor(197, 222, 201);
  doc.roundedRect(margin, y, contentWidth, heroBoxHeight, 3, 3, 'FD');

  if (diseaseImgDataUrl) {
    try {
      doc.addImage(diseaseImgDataUrl, 'JPEG', margin + 5, y + 5, imgBoxW, 32, undefined, 'FAST');
    } catch {
      // Skip image if unsupported
    }
  }

  const tx = margin + 5 + imgBoxW + imgGap;
  let ty = y + 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(25, 94, 59);
  doc.text(`${matchTypeLabel}  ·  ${top.disease.causeType}`, tx, ty);
  ty += 6.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(20, 35, 27);
  doc.text(titleLines, tx, ty);
  ty += titleLines.length * 6.5 + 1;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(45, 66, 54);
  doc.text(summaryLines, tx, ty);
  ty += summaryLines.length * 4.8 + 3;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(20, 35, 27);
  doc.text('Symptom Match:', tx, ty);
  doc.setTextColor(25, 94, 59);
  doc.text(
    `${top.matchPercent}% (${top.matchedSymptomCount} of ${top.totalDiseaseSymptoms} known signs)`,
    tx + 30,
    ty
  );
  ty += 3;

  // Progress bar
  doc.setFillColor(212, 230, 218);
  doc.roundedRect(tx, ty, heroTextWidth, 3.2, 1.5, 1.5, 'F');
  const fillW = Math.max(2, (heroTextWidth * Math.min(100, Math.max(0, top.matchPercent))) / 100);
  doc.setFillColor(25, 94, 59);
  doc.roundedRect(tx, ty, fillW, 3.2, 1.5, 1.5, 'F');

  y += heroBoxHeight + 7;

  // Matched rules
  const firedRuleIds = top.firedRules.map((r) => r.ruleId).join(', ');
  if (firedRuleIds) {
    ensureSpace(8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(74, 93, 82);
    const ruleLines = doc.splitTextToSize(`Matched Rules: ${firedRuleIds}`, contentWidth);
    doc.text(ruleLines, margin, y);
    y += ruleLines.length * 4.5 + 4;
  }

  // Selected Symptoms
  ensureSpace(14);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 35, 27);
  doc.text(`Selected Symptoms (${data.symptomLabels.length})`, margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(35, 55, 44);
  for (const label of data.symptomLabels) {
    const lines = doc.splitTextToSize(`•  ${label}`, contentWidth - 4);
    ensureSpace(lines.length * 5 + 2);
    doc.text(lines, margin + 2, y);
    y += lines.length * 5 + 1.5;
  }
  y += 4;

  // Recommended Actions
  ensureSpace(14);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 35, 27);
  doc.text('Recommended Actions', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(35, 55, 44);
  for (const [idx, action] of top.disease.actions.entries()) {
    const lines = doc.splitTextToSize(`${idx + 1}.  ${action}`, contentWidth - 4);
    ensureSpace(lines.length * 5 + 2.5);
    doc.text(lines, margin + 2, y);
    y += lines.length * 5 + 2;
  }
  y += 4;

  // Other Possible Diseases
  if (data.result.alternatives.length > 0) {
    ensureSpace(16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(20, 35, 27);
    doc.text(`Other Possible Diseases (${data.result.alternatives.length})`, margin, y);
    y += 6;

    for (const [idx, alt] of data.result.alternatives.entries()) {
      const rowText = `#${idx + 2} ${alt.disease.name} (${alt.disease.causeType}) — ${alt.matchPercent}% match (${alt.matchedSymptomCount}/${alt.totalDiseaseSymptoms} signs)`;
      const lines = doc.splitTextToSize(rowText, contentWidth - 8);
      const rowH = lines.length * 5 + 5;
      ensureSpace(rowH + 3);
      doc.setFillColor(250, 251, 249);
      doc.setDrawColor(220, 228, 222);
      doc.roundedRect(margin, y, contentWidth, rowH, 2, 2, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(20, 35, 27);
      doc.text(lines, margin + 4, y + 5.5);
      y += rowH + 2.5;
    }
    y += 3;
  }

  // Disclaimer footer
  ensureSpace(12);
  doc.setDrawColor(230, 236, 231);
  doc.line(margin, y, margin + contentWidth, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(86, 105, 94);
  const footerLines = doc.splitTextToSize(
    'CluckWise provides rule-based guidance from poultry veterinary references. For severe or spreading flock illness, consult a qualified veterinarian.',
    contentWidth
  );
  doc.text(footerLines, margin, y);

  const diseaseSlug = top.disease.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  doc.save(`cluckwise-${diseaseSlug || 'diagnosis'}.pdf`);
}

function buildPrintableDiagnosisHtml(data: PrintableReportData): string {
  const top = data.result.topMatch;
  if (!top) return '';

  const formattedDate = escapeHtml(
    data.generatedAt.toLocaleString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  );

  const matchTypeLabel = escapeHtml(
    data.result.isExactRuleMatch && top.fullRuleCount > 0
      ? 'Most Likely Disease (Full Rule Match)'
      : 'Closest Possible Match (Partial Symptoms)'
  );

  const imageUrl = resolveSafeImageUrl(top.disease.image);
  const imageHtml = imageUrl
    ? `<div class="hero-img-wrap"><img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(
        top.disease.name
      )}" onerror="this.parentElement.style.display='none'" /></div>`
    : '';

  const symptomsHtml = data.symptomLabels
    .map((label) => `<li>${escapeHtml(label)}</li>`)
    .join('');

  const actionsHtml = top.disease.actions
    .map((act) => `<li>${escapeHtml(act)}</li>`)
    .join('');

  const alternativesHtml =
    data.result.alternatives.length > 0
      ? `
        <section class="card">
          <h2>Other Possible Diseases (${data.result.alternatives.length})</h2>
          <div class="alt-list">
            ${data.result.alternatives
              .map(
                (alt, idx) => `
              <div class="alt-item">
                <div>
                  <strong>#${idx + 2} ${escapeHtml(alt.disease.name)}</strong>
                  <span class="muted"> · ${escapeHtml(alt.disease.causeType)} · ${alt.matchedSymptomCount}/${alt.totalDiseaseSymptoms} signs</span>
                </div>
                <strong class="accent">${alt.matchPercent}%</strong>
              </div>`
              )
              .join('')}
          </div>
        </section>`
      : '';

  const notesHtml = data.notes.trim()
    ? `<p class="note-box"><strong>Flock / Coop Note:</strong> ${escapeHtml(data.notes.trim())}</p>`
    : '';

  const firedRuleIds = top.firedRules.map((r) => r.ruleId).join(', ');
  const rulesHtml = firedRuleIds
    ? `<p class="muted" style="margin: 0 0 12px;"><strong>Matched Rules:</strong> ${escapeHtml(
        firedRuleIds
      )}</p>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CluckWise Diagnosis Report — ${escapeHtml(top.disease.name)}</title>
  <style>
    @page { margin: 14mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    html, body { margin: 0; padding: 0; background: #FFFFFF; color: #14231B; font-family: system-ui, -apple-system, sans-serif; line-height: 1.5; }
    .page { max-width: 820px; margin: 0 auto; }
    .topbar { border-bottom: 1px solid #E6ECE7; padding-bottom: 12px; margin-bottom: 16px; }
    .brand { font-size: 20px; font-weight: 800; color: #133F29; margin: 0; }
    .meta { font-size: 13px; color: #4A5D52; margin: 4px 0 0; }
    .note-box { background: #F7FAF8; border: 1px solid #DCE4DE; border-radius: 10px; padding: 10px 14px; margin: 0 0 16px; font-size: 14px; }
    .hero { background: #EEF6F0; border: 1px solid #C5DEC9; border-radius: 14px; padding: 18px; margin-bottom: 18px; display: flex; gap: 18px; align-items: center; }
    .hero-img-wrap { width: 170px; height: 128px; border-radius: 10px; overflow: hidden; border: 1px solid #C5DEC9; background: #FFFFFF; flex-shrink: 0; }
    .hero-img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .hero-body { flex: 1; min-width: 0; }
    .badge { font-size: 13px; font-weight: 700; color: #195E3B; margin: 0 0 4px; }
    h1 { font-size: 24px; margin: 0 0 6px; color: #14231B; }
    h2 { font-size: 16px; margin: 0 0 10px; color: #14231B; }
    .bar-wrap { width: 100%; height: 11px; background: #D4E6DA; border-radius: 999px; overflow: hidden; margin: 8px 0 6px; }
    .bar-fill { height: 100%; background: #195E3B; border-radius: 999px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 16px; }
    .card { border: 1px solid #DCE4DE; border-radius: 12px; padding: 16px; margin-bottom: 14px; background: #FAFBF9; }
    ul, ol { margin: 0; padding-left: 20px; }
    li { margin-bottom: 6px; font-size: 14px; }
    .alt-list { display: flex; flex-direction: column; gap: 8px; }
    .alt-item { display: flex; justify-content: space-between; align-items: center; gap: 12px; background: #FFFFFF; border: 1px solid #DCE4DE; border-radius: 10px; padding: 9px 12px; font-size: 14px; }
    .muted { color: #4A5D52; font-size: 13px; }
    .accent { color: #195E3B; }
    .footer { font-size: 12px; color: #56695E; border-top: 1px solid #E6ECE7; padding-top: 12px; margin-top: 8px; }
  </style>
</head>
<body>
  <div class="page">
    <div class="topbar">
      <p class="brand">CluckWise — Chicken Disease Diagnosis Report</p>
      <p class="meta">Generated: ${formattedDate} · Age Group: ${escapeHtml(data.ageLabel)}</p>
    </div>

    ${notesHtml}

    <div class="hero">
      ${imageHtml}
      <div class="hero-body">
        <p class="badge">${matchTypeLabel} · ${escapeHtml(top.disease.causeType)}</p>
        <h1>${escapeHtml(top.disease.name)}</h1>
        <p style="margin: 0 0 10px; font-size: 14px;">${escapeHtml(top.disease.summary)}</p>
        <div style="display:flex; justify-content:space-between; font-weight:700; font-size: 14px;">
          <span>Symptom Match</span>
          <span class="accent">${top.matchPercent}% (${top.matchedSymptomCount} of ${top.totalDiseaseSymptoms} known signs)</span>
        </div>
        <div class="bar-wrap"><div class="bar-fill" style="width:${top.matchPercent}%"></div></div>
      </div>
    </div>

    ${rulesHtml}

    <div class="grid">
      <section class="card" style="margin-bottom:0;">
        <h2>Selected Symptoms (${data.symptomLabels.length})</h2>
        <ul>${symptomsHtml}</ul>
      </section>
      <section class="card" style="margin-bottom:0;">
        <h2>Recommended Actions</h2>
        <ol>${actionsHtml}</ol>
      </section>
    </div>

    ${alternativesHtml}

    <p class="footer">
      CluckWise provides rule-based guidance from poultry veterinary references. For severe or spreading flock illness, consult a qualified veterinarian.
    </p>
  </div>
</body>
</html>`;
}

let activePrintIframe: HTMLIFrameElement | null = null;

function removeActivePrintIframe() {
  if (activePrintIframe && activePrintIframe.parentNode) {
    activePrintIframe.parentNode.removeChild(activePrintIframe);
  }
  activePrintIframe = null;
}

export function printDiagnosisReport(
  data: PrintableReportData,
  onPrintBlocked: () => void
): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    onPrintBlocked();
    return;
  }

  const html = buildPrintableDiagnosisHtml(data);
  if (!html) {
    onPrintBlocked();
    return;
  }

  removeActivePrintIframe();

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.className = 'no-print';
  iframe.style.position = 'fixed';
  iframe.style.left = '-10000px';
  iframe.style.top = '0';
  iframe.style.width = '840px';
  iframe.style.height = '1100px';
  iframe.style.border = '0';
  iframe.style.pointerEvents = 'none';

  activePrintIframe = iframe;

  let triggered = false;
  const runPrint = () => {
    if (triggered) return;
    triggered = true;

    const win = iframe.contentWindow;
    const doc = iframe.contentDocument;
    if (!win || typeof win.print !== 'function') {
      removeActivePrintIframe();
      onPrintBlocked();
      return;
    }

    if (doc?.body) {
      void doc.body.offsetHeight;
    }

    let printConfirmed = false;
    const markConfirmed = () => {
      printConfirmed = true;
    };

    const mediaQuery =
      typeof win.matchMedia === 'function' ? win.matchMedia('print') : null;
    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        printConfirmed = true;
      }
    };

    win.addEventListener('beforeprint', markConfirmed);
    mediaQuery?.addEventListener?.('change', handleMediaChange);
    win.addEventListener(
      'afterprint',
      () => {
        window.setTimeout(() => {
          if (activePrintIframe === iframe) {
            removeActivePrintIframe();
          }
        }, 300);
      },
      { once: true }
    );

    try {
      win.focus();
      win.print();
    } catch {
      win.removeEventListener('beforeprint', markConfirmed);
      mediaQuery?.removeEventListener?.('change', handleMediaChange);
      removeActivePrintIframe();
      onPrintBlocked();
      return;
    }

    window.setTimeout(() => {
      win.removeEventListener('beforeprint', markConfirmed);
      mediaQuery?.removeEventListener?.('change', handleMediaChange);
      if (!printConfirmed) {
        onPrintBlocked();
      }
    }, 450);
  };

  document.body.appendChild(iframe);

  const doc = iframe.contentDocument;
  if (doc) {
    doc.open();
    doc.write(html);
    doc.close();

    const imgs = Array.from(doc.querySelectorAll('img'));
    const pendingImgs = imgs.filter((img) => !img.complete);

    if (pendingImgs.length === 0) {
      runPrint();
      return;
    }

    let remaining = pendingImgs.length;
    const finishOne = () => {
      remaining -= 1;
      if (remaining <= 0) {
        runPrint();
      }
    };
    for (const img of pendingImgs) {
      img.addEventListener('load', finishOne, { once: true });
      img.addEventListener('error', finishOne, { once: true });
    }
    window.setTimeout(runPrint, 450);
  } else {
    iframe.onload = runPrint;
    iframe.srcdoc = html;
  }
}
