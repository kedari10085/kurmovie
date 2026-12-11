import crypto from "node:crypto";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createKurMovieMcpServer } from "@/lib/mcp/kurmovie-mcp";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function timingSafeMatch(expected: string, actual: string): boolean {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(actual, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function authenticateMcpRequest(req: Request): { ok: true; clientLabel: string } | { ok: false; res: Response } {
  const expectedToken = process.env.KURMOVIE_MCP_TOKEN;
  if (!expectedToken || expectedToken.length < 16) {
    return {
      ok: false,
      res: Response.json(
        {
          error: "MCP server is locked until KURMOVIE_MCP_TOKEN (16+ chars) is configured in environment variables.",
        },
        { status: 503 }
      ),
    };
  }

  const authHeader = req.headers.get("authorization") || "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !timingSafeMatch(expectedToken, match[1].trim())) {
    return {
      ok: false,
      res: Response.json(
        { error: "Unauthorized. Provide Authorization: Bearer <KURMOVIE_MCP_TOKEN>." },
        {
          status: 401,
          headers: { "WWW-Authenticate": 'Bearer realm="KurMovie MCP"' },
        }
      ),
    };
  }

  const userAgent = (req.headers.get("user-agent") || "mcp-client").slice(0, 64);
  return { ok: true, clientLabel: userAgent };
}

async function handleMcpRequest(req: Request): Promise<Response> {
  const ip = (req.headers.get("x-forwarded-for") || "127.0.0.1").split(",")[0].trim();
  const limit = checkRateLimit(`mcp:${ip}`, 60, 60_000);
  if (!limit.allowed) {
    return Response.json({ error: "MCP rate limit exceeded" }, { status: 429 });
  }

  const auth = authenticateMcpRequest(req);
  if (!auth.ok) return auth.res;

  // Stateless Streamable HTTP transport per request for reliable serverless execution on Vercel
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  const server = createKurMovieMcpServer(auth.clientLabel);
  await server.connect(transport);
  try {
    return await transport.handleRequest(req);
  } finally {
    await server.close().catch(() => {});
  }
}

export async function POST(req: Request): Promise<Response> {
  return handleMcpRequest(req);
}

export async function GET(req: Request): Promise<Response> {
  return handleMcpRequest(req);
}

export async function DELETE(req: Request): Promise<Response> {
  return handleMcpRequest(req);
}
