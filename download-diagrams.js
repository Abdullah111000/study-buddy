const fs = require("fs");
const https = require("https");
const http = require("http");
const path = require("path");

const outputDir = path.join("d:\\New folder\\Next Js\\Study-Buddy", "diagram_images");
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

const diagrams = [
  {
    name: "er_diagram",
    code: `erDiagram
    AUTH_USERS ||--o| PROFILES : "has profile"
    AUTH_USERS ||--o{ TASKS : "owns"
    AUTH_USERS ||--o{ NOTIFICATIONS : "receives"
    TASKS ||--o{ NOTIFICATIONS : "triggers"

    PROFILES {
        uuid id PK
        text full_name
        text role
        text timezone
        text avatar_url
        timestamptz created_at
        timestamptz updated_at
    }

    TASKS {
        uuid id PK
        uuid user_id FK
        text title
        text description
        text category
        text subject
        timestamptz due_at
        text status
        timestamptz created_at
        timestamptz updated_at
    }

    NOTIFICATIONS {
        uuid id PK
        uuid user_id FK
        uuid task_id FK
        text title
        text message
        timestamptz scheduled_for
        timestamptz sent_at
        timestamptz read_at
        text channel
        timestamptz created_at
    }`,
  },
  {
    name: "context_architecture",
    code: `flowchart TD
    A["AppProvider"] --> B["ThemeProvider"]
    B --> C["AuthProvider"]
    C --> D["TaskProvider"]
    D --> E["ScreenLoaderProvider"]
    E --> F["Application Pages"]

    C -->|provides| G["user, isAuth, isAdmin, login, register, logout"]
    D -->|provides| H["tasks, notifications, stats, CRUD operations, filters"]`,
  },
  {
    name: "app_architecture",
    code: `flowchart TD
    subgraph Client["Frontend - Next.js 16 + React 19"]
        Pages["App Router Pages"]
        Components["UI Components"]
        Context["Context Providers"]
        Services["Service Layer"]
    end

    subgraph Backend["Backend - Supabase Cloud"]
        Auth["Supabase Auth"]
        DB["PostgreSQL Database"]
        RLS["Row Level Security"]
        RPC["RPC Functions"]
        Triggers["DB Triggers"]
    end

    subgraph External["External Services"]
        Cloudinary["Cloudinary - Image Storage"]
    end

    Pages --> Components
    Components --> Context
    Context --> Services
    Services --> Auth
    Services --> DB
    DB --> RLS
    DB --> RPC
    DB --> Triggers
    Services --> Cloudinary`,
  },
];

function downloadImage(url, filepath) {
  return new Promise((resolve, reject) => {
    const makeRequest = (reqUrl) => {
      const client = reqUrl.startsWith("https") ? https : http;
      client.get(reqUrl, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          makeRequest(res.headers.location);
          return;
        }
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode} for ${reqUrl}`));
          return;
        }
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          const buffer = Buffer.concat(chunks);
          fs.writeFileSync(filepath, buffer);
          console.log(`Downloaded: ${filepath} (${buffer.length} bytes)`);
          resolve(filepath);
        });
        res.on("error", reject);
      }).on("error", reject);
    };
    makeRequest(url);
  });
}

async function main() {
  for (const d of diagrams) {
    const encoded = Buffer.from(d.code).toString("base64url");
    const url = `https://mermaid.ink/img/${encoded}?type=png&bgColor=white&theme=default&width=800`;
    const outPath = path.join(outputDir, `${d.name}.png`);
    try {
      await downloadImage(url, outPath);
    } catch (err) {
      console.error(`Failed to download ${d.name}:`, err.message);
    }
  }
  console.log("All done!");
}

main();
