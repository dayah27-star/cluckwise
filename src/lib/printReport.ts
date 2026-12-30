import type { DiagnosisOutput, AgeGroupId } from '../data/poultryKnowledgeBase';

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

export function buildPrintableDiagnosisHtml(data: PrintableReportData): string {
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
    ? `<p><strong>Flock / Coop Note:</strong> ${escapeHtml(data.notes.trim())}</p>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CluckWise Diagnosis Report — ${escapeHtml(top.disease.name)}</title>
  <style>
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { font-family: system-ui, -apple-system, sans-serif; color: #14231B; background: #F6F8F6; margin: 0; padding: 24px; line-height: 1.5; }
    .page { max-width: 820px; margin: 0 auto; background: #FFFFFF; border: 1px solid #DCE4DE; border-radius: 16px; padding: 28px; }
    .topbar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; border-bottom: 1px solid #E6ECE7; padding-bottom: 16px; margin-bottom: 20px; }
    .brand { font-size: 22px; font-weight: 800; color: #133F29; margin: 0; }
    .meta { font-size: 13px; color: #4A5D52; margin: 4px 0 0; }
    .print-btn { background: #195E3B; color: #FFFFFF; border: none; border-radius: 10px; padding: 10px 16px; font-size: 14px; font-weight: 600; cursor: pointer; }
    .hero { background: #EEF6F0; border: 1px solid #C5DEC9; border-radius: 14px; padding: 20px; margin-bottom: 20px; }
    .badge { font-size: 13px; font-weight: 700; color: #195E3B; margin: 0 0 6px; }
    h1 { font-size: 26px; margin: 0 0 8px; color: #14231B; }
    h2 { font-size: 17px; margin: 0 0 12px; color: #14231B; }
    .bar-wrap { width: 100%; height: 12px; background: #D4E6DA; border-radius: 999px; overflow: hidden; margin: 10px 0 6px; }
    .bar-fill { height: 100%; background: #195E3B; border-radius: 999px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
    .card { border: 1px solid #DCE4DE; border-radius: 14px; padding: 18px; margin-bottom: 16px; background: #FAFBF9; }
    ul, ol { margin: 0; padding-left: 20px; }
    li { margin-bottom: 6px; }
    .alt-list { display: flex; flex-direction: column; gap: 8px; }
    .alt-item { display: flex; justify-content: space-between; align-items: center; gap: 12px; background: #FFFFFF; border: 1px solid #DCE4DE; border-radius: 10px; padding: 10px 14px; }
    .muted { color: #4A5D52; font-size: 13px; }
    .accent { color: #195E3B; }
    .footer { font-size: 12px; color: #56695E; border-top: 1px solid #E6ECE7; padding-top: 14px; margin-top: 8px; }
    @media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
    @media print { body { background: #FFFFFF; padding: 0; } .page { border: none; padding: 0; } .no-print { display: none !important; } }
  </style>
</head>
<body>
  <div class="page">
    <div class="topbar">
      <div>
        <p class="brand">CluckWise — Chicken Disease Diagnosis Report</p>
        <p class="meta">Generated: ${formattedDate} · Age Group: ${escapeHtml(data.ageLabel)}</p>
      </div>
      <button class="print-btn no-print" onclick="window.print()">Print / Save PDF</button>
    </div>

    ${notesHtml}

    <div class="hero">
      <p class="badge">${matchTypeLabel} · ${escapeHtml(top.disease.causeType)}</p>
      <h1>${escapeHtml(top.disease.name)}</h1>
      <p style="margin: 0 0 12px;">${escapeHtml(top.disease.summary)}</p>
      <div style="display:flex; justify-content:space-between; font-weight:700;">
        <span>Symptom Match</span>
        <span class="accent">${top.matchPercent}% (${top.matchedSymptomCount} of ${top.totalDiseaseSymptoms} known signs)</span>
      </div>
      <div class="bar-wrap"><div class="bar-fill" style="width:${top.matchPercent}%"></div></div>
    </div>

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

export function downloadDiagnosisReportHtml(data: PrintableReportData): void {
  const html = buildPrintableDiagnosisHtml(data);
  if (!html) return;

  const diseaseSlug = (data.result.topMatch?.disease.name || 'report')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `cluckwise-${diseaseSlug || 'diagnosis'}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function triggerPrintWithFallback(onPrintBlocked: () => void): void {
  if (typeof window === 'undefined' || typeof window.print !== 'function') {
    onPrintBlocked();
    return;
  }

  let printConfirmed = false;
  const markConfirmed = () => {
    printConfirmed = true;
  };

  const mediaQuery =
    typeof window.matchMedia === 'function' ? window.matchMedia('print') : null;
  const handleMediaChange = (e: MediaQueryListEvent) => {
    if (e.matches) {
      printConfirmed = true;
    }
  };

  window.addEventListener('beforeprint', markConfirmed);
  mediaQuery?.addEventListener?.('change', handleMediaChange);

  const cleanup = () => {
    window.removeEventListener('beforeprint', markConfirmed);
    mediaQuery?.removeEventListener?.('change', handleMediaChange);
  };

  try {
    window.print();
  } catch {
    cleanup();
    onPrintBlocked();
    return;
  }

  window.setTimeout(() => {
    cleanup();
    if (!printConfirmed) {
      onPrintBlocked();
    }
  }, 350);
}
