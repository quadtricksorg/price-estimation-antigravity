import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { COMPANY_CONFIG } from '../config/company.config';
import { PRICING_CONFIG } from '../config/pricing.config';
import type { CalculatedEstimate, CustomerDetails } from '../types/pricing';
import { formatCurrencyPdf } from './currencyFormatter';

export interface GenerateQuotePdfOptions {
  estimate: CalculatedEstimate;
  quoteId: string;
  issueDate?: Date;
  customerDetails?: Partial<CustomerDetails>;
  projectNotes?: string;
  clientQuotationNotes?: string;
  mode?: 'customer' | 'internal';
}

function drawQuadTricksVectorEmblem(doc: jsPDF, x: number, y: number, size: number): void {
  // White rounded badge chip (mirrors .bg-logo-chip on quadtricks.in)
  doc.setFillColor(244, 246, 250);
  doc.roundedRect(x, y, size, size, size * 0.22, size * 0.22, 'F');

  const pad = size * 0.18;
  const inner = size - pad * 2;
  const ox = x + pad;
  const oy = y + pad;

  // Stylized geometric QuadTricks "Q" body in deep obsidian black
  doc.setFillColor(12, 14, 20);
  const s = inner / 100;
  doc.lines(
    [
      [22 * s, 0],
      [0, 56 * s],
      [-18 * s, 0],
      [0, -30 * s],
      [-26 * s, 26 * s],
      [0, 12 * s],
      [26 * s, 0],
      [14 * s, 14 * s],
      [-52 * s, 0],
      [-14 * s, -14 * s],
      [0, -24 * s],
    ],
    ox + 56 * s,
    oy + 10 * s,
    [1, 1],
    'F',
    true
  );

  // Signature orange-red right triangle tail
  doc.setFillColor(255, 106, 0);
  doc.triangle(
    ox + 72 * s,
    oy + 66 * s,
    ox + 92 * s,
    oy + 88 * s,
    ox + 72 * s,
    oy + 88 * s,
    'F'
  );
}

export function buildQuotePdfDocument(options: GenerateQuotePdfOptions): jsPDF {
  const {
    estimate,
    quoteId,
    issueDate = new Date(),
    customerDetails,
    projectNotes,
    clientQuotationNotes,
  } = options;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  const currency = estimate.currency;
  const service = PRICING_CONFIG.services[estimate.serviceId];
  const pkg = service.packages[estimate.packageTier];

  const validUntil = new Date(issueDate.getTime() + COMPANY_CONFIG.quotation.validityDays * 86400000);
  const fmtDate = (d: Date) =>
    d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' });

  // 1. Dark Obsidian Agency Header Banner
  doc.setFillColor(11, 13, 20);
  doc.rect(0, 0, pageWidth, 42, 'F');

  // Subtle crimson-orange bottom accent rule under header
  doc.setFillColor(224, 36, 47);
  doc.rect(0, 42, pageWidth, 1.2, 'F');

  drawQuadTricksVectorEmblem(doc, margin, 10, 14);

  doc.setTextColor(244, 246, 250);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('QUADTRICKS', margin + 18, 16.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(175, 182, 198);
  doc.text(COMPANY_CONFIG.tagline, margin + 18, 22);
  doc.text(
    `${COMPANY_CONFIG.websiteUrl}  |  ${COMPANY_CONFIG.email}  |  WhatsApp: ${COMPANY_CONFIG.whatsapp.display}`,
    margin,
    34.5
  );

  // Right side Quotation badge
  doc.setTextColor(244, 246, 250);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('PROJECT ESTIMATE', pageWidth - margin, 15, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(200, 206, 220);
  doc.text(`Ref: ${quoteId}`, pageWidth - margin, 21, { align: 'right' });
  doc.text(`Issued: ${fmtDate(issueDate)}`, pageWidth - margin, 26, { align: 'right' });
  doc.text(`Valid Until: ${fmtDate(validUntil)}`, pageWidth - margin, 31, { align: 'right' });

  let cursorY = 51;

  // 2. Two-column Metadata Cards (Client & Project Overview)
  const colGap = 6;
  const colW = (contentWidth - colGap) / 2;

  doc.setFillColor(247, 248, 251);
  doc.setDrawColor(226, 230, 238);
  doc.roundedRect(margin, cursorY, colW, 30, 2.5, 2.5, 'FD');
  doc.roundedRect(margin + colW + colGap, cursorY, colW, 30, 2.5, 2.5, 'FD');

  // Left Box: Prepared For
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(224, 36, 47);
  doc.text('PREPARED FOR', margin + 4, cursorY + 6);

  doc.setTextColor(22, 26, 36);
  doc.setFontSize(9.5);
  const clientName = customerDetails?.name?.trim() || 'Valued Client';
  const clientCompany = customerDetails?.company?.trim();
  doc.text(clientName, margin + 4, cursorY + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 88, 104);
  if (clientCompany) {
    doc.text(clientCompany, margin + 4, cursorY + 17);
  }
  const contactLine = [customerDetails?.email?.trim(), customerDetails?.phone?.trim()]
    .filter(Boolean)
    .join('  |  ');
  doc.text(
    contactLine || 'Prepared with QuadTricks Estimate',
    margin + 4,
    cursorY + (clientCompany ? 22.5 : 17.5),
    { maxWidth: colW - 8 }
  );

  // Right Box: Project Scope Summary
  const rightX = margin + colW + colGap;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(224, 36, 47);
  doc.text('PROJECT OVERVIEW', rightX + 4, cursorY + 6);

  doc.setTextColor(22, 26, 36);
  doc.setFontSize(9.5);
  doc.text(
    customerDetails?.projectTitle?.trim() || estimate.serviceName,
    rightX + 4,
    cursorY + 12,
    { maxWidth: colW - 8 }
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 88, 104);
  doc.text(`Package: ${estimate.packageName}`, rightX + 4, cursorY + 17.5);
  doc.text(`Estimated Time: ${estimate.deliveryTimeline}`, rightX + 4, cursorY + 22.5);
  doc.text(`Currency: ${currency} (Base: INR)`, rightX + 4, cursorY + 27.5);

  cursorY += 37;

  // 3. Itemized One-Time Investment Table
  const tableRows: Array<[string, string, string, string]> = [
    [
      `${estimate.packageName}\n${pkg.tagline}`,
      'One-Time',
      '1',
      formatCurrencyPdf(estimate.basePackagePriceInr, currency),
    ],
  ];

  for (const item of estimate.optionLines) {
    tableRows.push([
      item.label,
      'One-Time',
      String(item.quantity),
      item.isIncluded ? 'Included (0)' : formatCurrencyPdf(item.totalInr, currency),
    ]);
  }

  for (const item of estimate.addonLines) {
    tableRows.push([
      item.description ? `${item.label}\n${item.description}` : item.label,
      'One-Time',
      String(item.quantity),
      formatCurrencyPdf(item.totalInr, currency),
    ]);
  }

  for (const item of estimate.customLineItems) {
    tableRows.push([
      item.description ? `${item.label}\n${item.description}` : item.label,
      'One-Time',
      String(item.quantity),
      formatCurrencyPdf(item.totalInr, currency),
    ]);
  }

  for (const inc of estimate.includedAddonLines) {
    tableRows.push([
      `${inc.label} (${inc.note || 'Included'})`,
      'Included',
      '1',
      'Included',
    ]);
  }

  autoTable(doc, {
    startY: cursorY,
    head: [['Feature / Item', 'Billing', 'Qty', `Amount (${currency})`]],
    body: tableRows,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: {
      fillColor: [18, 22, 34],
      textColor: [244, 246, 250],
      fontStyle: 'bold',
      fontSize: 8.5,
      cellPadding: 3,
    },
    bodyStyles: {
      textColor: [30, 35, 48],
      fontSize: 8.5,
      cellPadding: 2.8,
    },
    columnStyles: {
      0: { cellWidth: contentWidth * 0.56 },
      1: { cellWidth: contentWidth * 0.16, halign: 'center' },
      2: { cellWidth: contentWidth * 0.08, halign: 'center' },
      3: { cellWidth: contentWidth * 0.2, halign: 'right', fontStyle: 'bold' },
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  cursorY = ((doc as any).lastAutoTable?.finalY ?? cursorY + 40) + 6;

  // 4. Financial Totals Box
  const totalsWidth = 94;
  const totalsX = pageWidth - margin - totalsWidth;
  const summaryLines: Array<[string, string, boolean?]> = [
    ['One-Time Subtotal', formatCurrencyPdf(estimate.oneTimeSubtotalInr, currency)],
  ];

  if (estimate.discountAmountInr > 0) {
    summaryLines.push([
      `Discount (${estimate.discountLabel})`,
      `- ${formatCurrencyPdf(estimate.discountAmountInr, currency)}`,
    ]);
  }

  summaryLines.push([
    estimate.taxLabel,
    estimate.taxEnabled
      ? formatCurrencyPdf(estimate.taxAmountInr, currency)
      : formatCurrencyPdf(0, currency),
  ]);

  if (estimate.isPriceOverridden) {
    summaryLines.push([
      'Agreed Quotation Adjustment',
      formatCurrencyPdf(estimate.finalOneTimeTotalInr - estimate.calculatedOneTimeTotalInr, currency),
    ]);
  }

  summaryLines.push([
    'Estimated One-Time Total',
    formatCurrencyPdf(estimate.finalOneTimeTotalInr, currency),
    true,
  ]);

  // Measure left features & right totals heights safely so neither wraps over the other
  const leftSummaryWidth = contentWidth - totalsWidth - 8;
  const wrappedFeatureItems = pkg.includedFeatures.map((feat) =>
    doc.splitTextToSize(`• ${feat}`, leftSummaryWidth)
  );
  const featuresTotalHeight =
    9 + wrappedFeatureItems.reduce((sum, lines) => sum + lines.length * 4 + 0.6, 0);

  const labelMaxWidth = totalsWidth - 38;
  const measuredTotalsRows = summaryLines.map(([label, val, isBold]) => {
    const labelLines = doc.splitTextToSize(label, labelMaxWidth) as string[];
    return { labelLines, val, isBold: Boolean(isBold) };
  });
  const boxHeight =
    8 + measuredTotalsRows.reduce((sum, row) => sum + Math.max(1, row.labelLines.length) * 4.4 + 2.4, 0);

  const sectionHeight = Math.max(boxHeight, featuresTotalHeight);
  if (cursorY + sectionHeight + 18 > pageHeight - 20) {
    doc.addPage();
    cursorY = 20;
  }

  doc.setFillColor(247, 248, 251);
  doc.setDrawColor(220, 224, 234);
  doc.roundedRect(totalsX, cursorY, totalsWidth, boxHeight, 2, 2, 'FD');

  let ty = cursorY + 6;
  for (const row of measuredTotalsRows) {
    if (row.isBold) {
      doc.setDrawColor(224, 36, 47);
      doc.line(totalsX + 3, ty - 3.5, totalsX + totalsWidth - 3, ty - 3.5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 18, 28);
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(72, 80, 96);
    }
    doc.text(row.labelLines, totalsX + 4, ty);
    doc.text(row.val, totalsX + totalsWidth - 4, ty, { align: 'right' });
    ty += Math.max(1, row.labelLines.length) * 4.4 + 2.4;
  }

  // Included Package Features Summary on the left of the Totals block
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(22, 26, 36);
  doc.text("What's Included in This Package:", margin, cursorY + 4);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(72, 80, 96);
  let fy = cursorY + 9;
  for (const lines of wrappedFeatureItems) {
    doc.text(lines, margin, fy);
    fy += lines.length * 4 + 0.6;
  }

  cursorY = Math.max(cursorY + boxHeight, fy) + 6;

  // 5. Separate Recurring Expenses Table (Monthly / Annual)
  if (estimate.hasRecurringCharges) {
    if (cursorY + 35 > pageHeight - 20) {
      doc.addPage();
      cursorY = 20;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(224, 36, 47);
    doc.text('SEPARATE MONTHLY / YEARLY COSTS (NOT PART OF ONE-TIME TOTAL)', margin, cursorY);
    cursorY += 3;

    const recurringRows: Array<[string, string, string]> = [];
    for (const r of estimate.monthlyRecurringLines) {
      recurringRows.push([r.label, 'Monthly', `${formatCurrencyPdf(r.totalInr, currency)} / mo`]);
    }
    for (const r of estimate.annualRecurringLines) {
      recurringRows.push([r.label, 'Yearly', `${formatCurrencyPdf(r.totalInr, currency)} / yr`]);
    }

    autoTable(doc, {
      startY: cursorY,
      head: [['Ongoing Plan / Service', 'Billing', `Cost (${currency})`]],
      body: recurringRows,
      margin: { left: margin, right: margin },
      theme: 'striped',
      headStyles: { fillColor: [38, 43, 58], fontSize: 8.2 },
      bodyStyles: { fontSize: 8.2 },
      columnStyles: {
        0: { cellWidth: contentWidth * 0.6 },
        1: { cellWidth: contentWidth * 0.16, halign: 'center' },
        2: { cellWidth: contentWidth * 0.24, halign: 'right', fontStyle: 'bold' },
      },
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    cursorY = ((doc as any).lastAutoTable?.finalY ?? cursorY + 25) + 6;
  }

  // 6. Client Notes (never internal notes!)
  const combinedClientNotes = [clientQuotationNotes?.trim(), projectNotes?.trim()]
    .filter(Boolean)
    .join('\n\n');

  if (combinedClientNotes) {
    if (cursorY + 24 > pageHeight - 20) {
      doc.addPage();
      cursorY = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(22, 26, 36);
    doc.text('Project & Quotation Notes', margin, cursorY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(72, 80, 96);
    const wrapped = doc.splitTextToSize(combinedClientNotes, contentWidth);
    doc.text(wrapped, margin, cursorY + 5);
    cursorY += 7 + wrapped.length * 4;
  }

  // 7. Currency Disclaimer & Terms & Conditions
  if (cursorY + 42 > pageHeight - 16) {
    doc.addPage();
    cursorY = 20;
  }

  doc.setDrawColor(226, 230, 238);
  doc.line(margin, cursorY, pageWidth - margin, cursorY);
  cursorY += 5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(22, 26, 36);
  doc.text('Notes & Estimate Validity', margin, cursorY);
  cursorY += 4.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(92, 100, 118);

  const termsList: string[] = [...COMPANY_CONFIG.quotation.termsAndConditions];
  if (currency !== 'INR') {
    termsList.unshift(
      `Note: Base total in INR is ${formatCurrencyPdf(estimate.finalOneTimeTotalInr, 'INR')}. ${PRICING_CONFIG.currency.disclaimer}`
    );
  }

  for (const term of termsList) {
    const lines = doc.splitTextToSize(`• ${term}`, contentWidth);
    doc.text(lines, margin, cursorY);
    cursorY += lines.length * 3.5 + 0.8;
  }

  // 8. Bottom Footer
  doc.setFontSize(7.8);
  doc.setTextColor(110, 118, 134);
  doc.text(
    `${COMPANY_CONFIG.companyName}  •  ${COMPANY_CONFIG.studio.fullAddress}  •  WhatsApp: ${COMPANY_CONFIG.whatsapp.display}  •  ${COMPANY_CONFIG.websiteUrl}`,
    pageWidth / 2,
    pageHeight - 8,
    { align: 'center' }
  );

  return doc;
}

export function downloadQuotePdf(options: GenerateQuotePdfOptions): string {
  const doc = buildQuotePdfDocument(options);
  const safeId = options.quoteId.replace(/[^a-zA-Z0-9_-]/g, '');
  const filename = `${safeId || 'QuadTricks-Estimate'}.pdf`;
  doc.save(filename);
  return filename;
}
