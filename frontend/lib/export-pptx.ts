"use client";

export interface ExportSlide {
  title: string;
  type: string;
  content: string[];
}

const NAVY = "0B1220";
const BRAND = "4F46E5";
const MUTED = "64748B";

/** Build a .pptx in the browser and trigger the download. */
export async function exportDeckToPptx(opts: { fileName: string; slides: ExportSlide[]; subtitle?: string }) {
  const PptxGenJS = (await import("pptxgenjs")).default;
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
  pptx.title = opts.fileName;

  opts.slides.forEach((slide, index) => {
    const s = pptx.addSlide();
    if (index === 0 || slide.type === "cover") {
      s.background = { color: NAVY };
      s.addText(slide.title, { x: 0.8, y: 2.4, w: 11.7, h: 1.4, fontSize: 36, bold: true, color: "FFFFFF", fontFace: "Calibri" });
      s.addText(slide.content.join("  ·  "), { x: 0.8, y: 3.9, w: 11.7, h: 0.6, fontSize: 16, color: "C7D2FE", fontFace: "Calibri" });
      if (opts.subtitle) s.addText(opts.subtitle, { x: 0.8, y: 6.6, w: 11.7, h: 0.4, fontSize: 11, color: "94A3B8" });
      return;
    }
    s.background = { color: "FFFFFF" };
    s.addShape("rect", { x: 0, y: 0, w: 13.33, h: 0.12, fill: { color: BRAND }, line: { color: BRAND } });
    s.addText(slide.title, { x: 0.6, y: 0.4, w: 12.1, h: 0.8, fontSize: 26, bold: true, color: NAVY, fontFace: "Calibri" });
    s.addText(
      slide.content.map((text) => ({ text, options: { bullet: true, breakLine: true } })),
      { x: 0.8, y: 1.5, w: 11.7, h: 5.2, fontSize: 16, color: "1E293B", valign: "top", paraSpaceAfter: 10, fontFace: "Calibri" }
    );
    s.addText(`${index + 1}`, { x: 12.3, y: 6.95, w: 0.6, h: 0.35, fontSize: 10, color: MUTED, align: "right" });
    s.addText("Source: Finnhub reported fundamentals", { x: 0.6, y: 6.95, w: 8, h: 0.35, fontSize: 9, color: MUTED });
  });

  await pptx.writeFile({ fileName: `${opts.fileName}.pptx` });
}
