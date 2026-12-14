import type { TDocumentDefinitions, Content } from "pdfmake/interfaces";
import type { Plan } from "./trips";

export function tripDocument(
  plan: Plan,
  period: string,
  days: string[],
  labels: (id: number) => string,
  warnings: string[][][],
  tasks: string[],
): TDocumentDefinitions {
  const ink = "#263936",
    terra = "#9E4930",
    light = "#FAEFE5";
  const money = (n: number) => n.toLocaleString("vi-VN") + " THB";
  const total = plan.days.flat().reduce((acc, s) => acc + s.cost * plan.people, plan.extra);
  const content: Content[] = [
    { text: plan.name || "Bangkok", fontSize: 30, bold: true, margin: [0, 6, 0, 8] },
    {
      text:
        period + "   /   " + plan.people + " người   /   " + plan.days.flat().length + " điểm dừng",
      margin: [0, 0, 0, 24],
    },
    {
      table: {
        widths: ["*", "*"],
        body: [
          [
            {
              stack: [
                { text: "DỰ CHI CẢ NHÓM", color: "#F6D5B8", fontSize: 9 },
                { text: money(total), bold: true, fontSize: 20 },
                { text: (total * plan.rate).toLocaleString("vi-VN") + " VND" },
              ],
              fillColor: ink,
              color: "white",
              margin: 12,
            },
            {
              stack: [
                "Chi phí khác   " + money(plan.extra),
                plan.limit ? "Ngân sách   " + money(plan.limit) : "Chưa đặt ngân sách",
                "1 THB ≈ " + plan.rate + " VND",
              ],
              fillColor: light,
              margin: 12,
            },
          ],
        ],
      },
      layout: "noBorders",
    },
    {
      text: "Giờ Bangkok   /   Chi phí từng điểm tính theo người",
      color: terra,
      margin: [0, 14, 0, 8],
    },
  ];
  plan.days.forEach((day, i) => {
    content.push({
      margin: [0, 16, 0, 4],
      table: {
        widths: [66, "*", 90],
        headerRows: 1,
        keepWithHeaderRows: 1,
        dontBreakRows: true,
        body: [
          [
            { text: "NGÀY " + (i + 1), bold: true, color: terra, fillColor: light },
            { text: plan.start ? days[i] : "Linh hoạt", bold: true, fillColor: light },
            {
              text: money(day.reduce((a, s) => a + s.cost, 0)),
              alignment: "right",
              bold: true,
              fillColor: light,
            },
          ],
          ...(day.length
            ? day.map((s, k) => [
                { text: s.time || "Linh hoạt", bold: true },
                {
                  stack: [
                    { text: labels(s.id), bold: true },
                    { text: s.minutes + " phút", color: "#536865" },
                    ...warnings[i][k].map((text) => ({ text, color: terra, fontSize: 9 })),
                  ],
                },
                { text: money(s.cost), alignment: "right" as const },
              ])
            : [["", "Chưa có điểm dừng", ""]]),
        ],
      },
      layout: {
        hLineWidth: () => 0.5,
        hLineColor: () => "#E7DCD3",
        vLineWidth: () => 0,
        paddingTop: () => 8,
        paddingBottom: () => 8,
        paddingLeft: () => 8,
        paddingRight: () => 8,
      },
    });
  });
  content.push({
    unbreakable: true,
    stack: [
      {
        text: "Trước khi khởi hành",
        margin: [0, 24, 0, 8],
        color: terra,
        bold: true,
        fontSize: 16,
      },
      ...tasks.map((t, i) => ({ text: (plan.checked.includes(i) ? "[x]   " : "[   ]   ") + t })),
    ],
  });
  return {
    pageSize: "A4",
    pageMargins: [42, 64, 42, 58],
    defaultStyle: { fontSize: 11, color: ink, lineHeight: 1.3 },
    header: {
      text: "K R U N G    /    T R A V E L                                      BANGKOK     •     THAILAND",
      bold: true,
      color: terra,
      margin: [42, 28, 42, 0],
      fontSize: 10,
    },
    footer: (page, count) => ({
      text: "KRUNG TRAVEL      /      " + page + "   —   " + count,
      alignment: "right",
      color: terra,
      margin: [42, 16],
      fontSize: 9,
    }),
    content,
  };
}

export async function downloadTrip(doc: TDocumentDefinitions) {
  const [{ default: pdf }, { default: fonts }] = await Promise.all([
    import("pdfmake/build/pdfmake"),
    import("pdfmake/build/vfs_fonts"),
  ]);
  pdf.createPdf(doc, undefined, undefined, fonts).download("Krung-Travel-Bangkok.pdf");
}
