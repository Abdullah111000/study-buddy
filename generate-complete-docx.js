const fs = require("fs");
const path = require("path");
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  ShadingType,
  ImageRun,
  convertInchesToTwip,
} = require("docx");

const mdPath = "C:\\Users\\Abdullah\\.gemini\\antigravity\\brain\\bccf5e76-a221-47b6-8703-fac392ce54aa\\StudyBuddy_OOP_LAB_PROPOSAL.md";
const mdContent = fs.readFileSync(mdPath, "utf-8");
const lines = mdContent.split("\n");

const baseDir = "D:\\New folder\\Next Js\\Study-Buddy";
const imgDir = path.join(baseDir, "diagram_images");

const images = {
  logo: path.join(imgDir, "umt_logo.png"),
  er: path.join(imgDir, "er_diagram.png"),
  context: path.join(imgDir, "context_architecture.png"),
  app: path.join(imgDir, "app_architecture.png"),
};

// Check which images exist
for (const [key, p] of Object.entries(images)) {
  if (fs.existsSync(p)) {
    console.log(`Image found: ${key} (${fs.statSync(p).size} bytes)`);
  } else {
    console.warn(`Image NOT found: ${key} at ${p}`);
  }
}

const children = [];

// Helper: parse inline markdown (bold, code, plain)
function parseInline(text, defaultColor = "1F2937") {
  const runs = [];
  const regex = /(\*\*(.+?)\*\*|`(.+?)`|([^*`]+))/g;
  let m;
  while ((m = regex.exec(text)) !== null) {
    if (m[2]) {
      // Bold
      runs.push(
        new TextRun({
          text: m[2],
          bold: true,
          font: "Calibri",
          size: 22,
          color: defaultColor,
        })
      );
    } else if (m[3]) {
      // Inline Code
      runs.push(
        new TextRun({
          text: m[3],
          font: "Consolas",
          size: 20,
          color: "1D4ED8",
          shading: { type: ShadingType.SOLID, color: "F1F5F9", fill: "F1F5F9" },
        })
      );
    } else if (m[4]) {
      // Plain text
      runs.push(
        new TextRun({
          text: m[4],
          font: "Calibri",
          size: 22,
          color: defaultColor,
        })
      );
    }
  }
  if (runs.length === 0 && text) {
    runs.push(
      new TextRun({
        text: text,
        font: "Calibri",
        size: 22,
        color: defaultColor,
      })
    );
  }
  return runs;
}

// Helper: Table parser
function parseTable(tableLines) {
  const parseRow = (line) =>
    line
      .split("|")
      .filter((_, i, arr) => i > 0 && i < arr.length - 1)
      .map((c) => c.trim());

  if (tableLines.length < 2) return null;

  const headerCells = parseRow(tableLines[0]);
  const dataRows = tableLines.slice(2).map(parseRow);
  const colCount = headerCells.length || 1;
  const colWidth = Math.floor(9200 / colCount);

  const tableBorder = {
    style: BorderStyle.SINGLE,
    size: 4,
    color: "CBD5E1",
  };

  const borders = {
    top: tableBorder,
    bottom: tableBorder,
    left: tableBorder,
    right: tableBorder,
    insideHorizontal: tableBorder,
    insideVertical: tableBorder,
  };

  const makeRow = (cells, isHeader, rowIndex) =>
    new TableRow({
      tableHeader: isHeader,
      children: cells.map((cellText) => {
        const cleanText = cellText.replace(/\*\*/g, "").replace(/`/g, "");
        return new TableCell({
          width: { size: colWidth, type: WidthType.DXA },
          shading: isHeader
            ? { type: ShadingType.SOLID, color: "1E40AF", fill: "1E40AF" }
            : rowIndex % 2 === 1
            ? { type: ShadingType.SOLID, color: "F8FAFC", fill: "F8FAFC" }
            : undefined,
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: cleanText,
                  bold: isHeader,
                  font: "Calibri",
                  size: isHeader ? 21 : 20,
                  color: isHeader ? "FFFFFF" : "1E293B",
                }),
              ],
              spacing: { before: 80, after: 80 },
            }),
          ],
        });
      }),
    });

  const rows = [
    makeRow(headerCells, true, 0),
    ...dataRows.map((rowCells, idx) => makeRow(rowCells, false, idx + 1)),
  ];

  return new Table({
    rows,
    width: { size: 9200, type: WidthType.DXA },
    borders,
  });
}

// Add UMT Logo at the top if present
if (fs.existsSync(images.logo)) {
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new ImageRun({
          data: fs.readFileSync(images.logo),
          transformation: { width: 130, height: 130 },
        }),
      ],
      spacing: { before: 100, after: 150 },
    })
  );
}

let mermaidCounter = 0;
let i = 0;
let inCodeBlock = false;
let codeBlockLines = [];
let inTable = false;
let tableLines = [];

while (i < lines.length) {
  const line = lines[i];
  const trimmed = line.trim();

  // Handle Mermaid Diagrams
  if (trimmed.startsWith("```mermaid")) {
    mermaidCounter++;
    // Skip to closing ```
    i++;
    while (i < lines.length && !lines[i].trim().startsWith("```")) {
      i++;
    }
    i++; // Skip the closing ```

    let imgFile = null;
    let captionText = "";
    let width = 500;
    let height = 350;

    if (mermaidCounter === 1) {
      imgFile = images.er;
      captionText = "Figure 1: StudyBuddy Entity-Relationship Diagram (ERD)";
      width = 380;
      height = 684; // 800x1440 ratio
    } else if (mermaidCounter === 2) {
      imgFile = images.context;
      captionText = "Figure 2: Key React Context & State Architecture";
      width = 440;
      height = 541; // 800x985 ratio
    } else if (mermaidCounter === 3) {
      imgFile = images.app;
      captionText = "Figure 3: StudyBuddy Overall Application Architecture";
      width = 500;
      height = 431; // 800x690 ratio
    }

    if (imgFile && fs.existsSync(imgFile)) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new ImageRun({
              data: fs.readFileSync(imgFile),
              transformation: { width, height },
            }),
          ],
          spacing: { before: 180, after: 80 },
        })
      );
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: captionText,
              bold: true,
              italics: true,
              font: "Calibri",
              size: 20,
              color: "4B5563",
            }),
          ],
          spacing: { before: 40, after: 200 },
        })
      );
    } else {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: `[${captionText || "Diagram"}]`,
              italics: true,
              font: "Calibri",
              size: 20,
              color: "6B7280",
            }),
          ],
          spacing: { before: 100, after: 100 },
        })
      );
    }
    continue;
  }

  // Handle standard Code blocks (sql, bash, js, etc.)
  if (trimmed.startsWith("```") && !inCodeBlock) {
    inCodeBlock = true;
    codeBlockLines = [];
    i++;
    continue;
  }
  if (trimmed.startsWith("```") && inCodeBlock) {
    inCodeBlock = false;
    for (const codeLine of codeBlockLines) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: codeLine || " ",
              font: "Consolas",
              size: 18,
              color: "0F172A",
            }),
          ],
          spacing: { before: 20, after: 20 },
          shading: { type: ShadingType.SOLID, color: "F8FAFC", fill: "F8FAFC" },
        })
      );
    }
    children.push(new Paragraph({ children: [], spacing: { after: 80 } }));
    codeBlockLines = [];
    i++;
    continue;
  }
  if (inCodeBlock) {
    codeBlockLines.push(line);
    i++;
    continue;
  }

  // Handle Markdown Tables
  if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
    if (!inTable) {
      inTable = true;
      tableLines = [];
    }
    tableLines.push(trimmed);
    i++;
    continue;
  }
  if (inTable) {
    inTable = false;
    const tableElem = parseTable(tableLines);
    if (tableElem) {
      children.push(tableElem);
      children.push(new Paragraph({ children: [], spacing: { after: 100 } }));
    }
    tableLines = [];
    // Do not increment i so current line is processed
    continue;
  }

  // Handle Horizontal dividers and blank lines
  if (trimmed === "---" || trimmed === "***************" || trimmed === "") {
    if (trimmed === "---") {
      children.push(
        new Paragraph({
          children: [],
          spacing: { before: 80, after: 80 },
          border: {
            bottom: { style: BorderStyle.SINGLE, size: 6, color: "E2E8F0" },
          },
        })
      );
    }
    i++;
    continue;
  }

  // Blockquotes (> text)
  if (trimmed.startsWith("> ")) {
    const quoteText = trimmed.slice(2);
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: quoteText,
            italics: true,
            font: "Calibri",
            size: 22,
            color: "334155",
          }),
        ],
        indent: { left: convertInchesToTwip(0.4) },
        spacing: { before: 100, after: 100 },
        border: {
          left: { style: BorderStyle.SINGLE, size: 12, color: "2563EB" },
        },
      })
    );
    i++;
    continue;
  }

  // Heading 1 (# ...)
  if (trimmed.startsWith("# ")) {
    const text = trimmed.replace(/^#+ /, "");
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [
          new TextRun({
            text: text,
            bold: true,
            font: "Calibri",
            size: 34,
            color: "1E3A8A",
          }),
        ],
        spacing: { before: 300, after: 140 },
      })
    );
    i++;
    continue;
  }

  // Heading 2 (## ...)
  if (trimmed.startsWith("## ")) {
    const text = trimmed.replace(/^## /, "");
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [
          new TextRun({
            text: text,
            bold: true,
            font: "Calibri",
            size: 28,
            color: "1D4ED8",
          }),
        ],
        spacing: { before: 240, after: 100 },
      })
    );
    i++;
    continue;
  }

  // Heading 3 (### ...)
  if (trimmed.startsWith("### ")) {
    const text = trimmed.replace(/^### /, "");
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [
          new TextRun({
            text: text,
            bold: true,
            font: "Calibri",
            size: 24,
            color: "1E40AF",
          }),
        ],
        spacing: { before: 180, after: 80 },
      })
    );
    i++;
    continue;
  }

  // Bullet Lists (- ...)
  if (trimmed.startsWith("- ")) {
    const content = trimmed.slice(2);
    children.push(
      new Paragraph({
        bullet: { level: 0 },
        children: parseInline(content),
        spacing: { before: 35, after: 35 },
      })
    );
    i++;
    continue;
  }

  // Numbered Lists (1. ...)
  const numMatch = trimmed.match(/^(\d+)\.\s+(.+)/);
  if (numMatch) {
    const num = numMatch[1];
    const content = numMatch[2];
    children.push(
      new Paragraph({
        indent: { left: convertInchesToTwip(0.25) },
        children: [
          new TextRun({
            text: `${num}. `,
            bold: true,
            font: "Calibri",
            size: 22,
            color: "1E3A8A",
          }),
          ...parseInline(content),
        ],
        spacing: { before: 35, after: 35 },
      })
    );
    i++;
    continue;
  }

  // Regular paragraph
  children.push(
    new Paragraph({
      children: parseInline(trimmed),
      spacing: { before: 50, after: 50 },
    })
  );
  i++;
}

// Flush any leftover table
if (inTable && tableLines.length >= 2) {
  const tableElem = parseTable(tableLines);
  if (tableElem) children.push(tableElem);
}

const doc = new Document({
  creator: "StudyBuddy Team",
  title: "StudyBuddy — OOP Lab Project Proposal",
  description: "Complete Project Proposal with Technical Architecture and Implementation Details",
  sections: [
    {
      properties: {
        page: {
          margin: {
            top: convertInchesToTwip(1),
            bottom: convertInchesToTwip(1),
            left: convertInchesToTwip(1),
            right: convertInchesToTwip(1),
          },
        },
      },
      children,
    },
  ],
});

const outputPath = path.join(baseDir, "StudyBuddy_OOP_LAB_PROPOSAL.docx");

Packer.toBuffer(doc)
  .then((buffer) => {
    fs.writeFileSync(outputPath, buffer);
    console.log("SUCCESS: Complete DOCX generated with all diagrams at:", outputPath);
    console.log("File size:", buffer.length, "bytes");
  })
  .catch((err) => {
    console.error("Packer Error:", err);
  });
