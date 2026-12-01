function wrapLine(line: string, maxLength = 86) {
  if (!line.trim()) return [""];
  if (line.length <= maxLength) return [line];

  const words = line.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxLength && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }

  if (current) lines.push(current);
  return lines;
}

function escapePdfText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

export function downloadPdfFromText(text: string, filename: string) {
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginLeft = 72;
  const marginTop = 96;
  const lineHeight = 18;
  const fontSize = 12;
  const maxLinesPerPage = 34;

  const wrappedLines = text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .flatMap((line) => wrapLine(line));

  const pages: string[][] = [];
  for (let i = 0; i < wrappedLines.length; i += maxLinesPerPage) {
    pages.push(wrappedLines.slice(i, i + maxLinesPerPage));
  }

  const objects: string[] = [];
  const addObject = (content: string) => {
    objects.push(content);
    return objects.length;
  };

  const romanFontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman >>");
  const boldFontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold >>");
  const contentIds: number[] = [];
  const pageIds: number[] = [];

  for (const pageLines of pages) {
    let y = pageHeight - marginTop;
    const commands = ["BT", "0 0 0 rg"];

    for (const line of pageLines) {
      const trimmedLine = line.trim();
      const fontRef = trimmedLine.startsWith("Sub:") ? "/F2" : "/F1";
      commands.push(`${fontRef} ${fontSize} Tf`);
      commands.push(`1 0 0 1 ${marginLeft} ${y.toFixed(2)} Tm (${escapePdfText(line)}) Tj`);
      y -= lineHeight;
    }

    commands.push("ET");
    const stream = commands.join("\n");
    const contentId = addObject(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    contentIds.push(contentId);
  }

  const pagesId = addObject("<< /Type /Pages /Kids [] /Count 0 >>");

  for (const contentId of contentIds) {
    const pageId = addObject(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${romanFontId} 0 R /F2 ${boldFontId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  const catalogId = addObject(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];

  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
