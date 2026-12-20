// Notion MCP 서버를 HTTP 모드로 띄운다: npm run notion-mcp
import { spawn } from "node:child_process";

process.loadEnvFile(".env.local");
const { NOTION_API_TOKEN, NOTION_MCP_AUTH_TOKEN, NOTION_MCP_SERVER_URL } =
  process.env;
if (!NOTION_API_TOKEN || !NOTION_MCP_AUTH_TOKEN || !NOTION_MCP_SERVER_URL) {
  console.error(
    ".env.local에 NOTION_API_TOKEN, NOTION_MCP_AUTH_TOKEN, NOTION_MCP_SERVER_URL을 설정하세요.",
  );
  process.exit(1);
}

const { port } = new URL(NOTION_MCP_SERVER_URL);
const server = spawn(
  "node_modules/.bin/notion-mcp-server",
  ["--transport", "http", "--port", port || "3001"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      NOTION_TOKEN: NOTION_API_TOKEN,
      AUTH_TOKEN: NOTION_MCP_AUTH_TOKEN,
    },
  },
);
server.on("exit", (code) => process.exit(code ?? 0));
