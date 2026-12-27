/**
 * The front door of the test backend: one address for sign-in, the database
 * API and storage, like a Supabase project has, plus an inbox that keeps
 * every email instead of sending it (SMTP for sign-in mail, and a copy of
 * Resend's address for the site's own mail).
 */
import { createServer, request } from "node:http";
import { createServer as createTcp } from "node:net";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const PORTS = JSON.parse(process.env.STACK_PORTS);
const templates = process.env.STACK_TEMPLATES;
/** @type {Array<{to: string, subject: string, body: string, via: string, at: string}>} */
const inbox = [];

const targets = [
  ["/auth/v1", PORTS.auth],
  ["/rest/v1", PORTS.rest],
  ["/storage/v1", PORTS.storage],
];

const json = (res, status, body) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
};
const read = async (req) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks).toString("utf8");
};

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/inbox") {
    const to = url.searchParams.get("to");
    if (req.method === "DELETE") inbox.length = 0;
    return json(res, 200, to ? inbox.filter((m) => m.to === to) : inbox);
  }
  if (url.pathname === "/resend/emails") {
    const m = JSON.parse(await read(req));
    inbox.push({ to: m.to[0], subject: m.subject, body: m.text, via: "site", at: new Date().toISOString() });
    return json(res, 200, { id: String(inbox.length) });
  }
  if (url.pathname.startsWith("/templates/")) {
    res.writeHead(200, { "content-type": "text/html" });
    return res.end(readFileSync(join(templates, url.pathname.slice(11).replace(/[^a-z-.]/g, ""))));
  }
  const cors = {
    "access-control-allow-origin": req.headers.origin ?? "*",
    "access-control-allow-headers": req.headers["access-control-request-headers"] ?? "*",
    "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,HEAD,OPTIONS",
  };
  if (req.method === "OPTIONS") {
    res.writeHead(204, cors);
    return res.end();
  }
  const hit = targets.find(([prefix]) => url.pathname.startsWith(`${prefix}/`));
  if (!hit) return json(res, 404, { error: "no such service" });
  const [prefix, port] = hit;
  const headers = { ...req.headers, host: `127.0.0.1:${port}` };
  // A project's own front door turns a bare API key into a signed-out visitor.
  if (!headers.authorization && headers.apikey) headers.authorization = `Bearer ${headers.apikey}`;
  const up = request(
    { port, host: "127.0.0.1", method: req.method, path: req.url.slice(prefix.length), headers },
    (r) => {
      res.writeHead(r.statusCode, { ...r.headers, ...cors });
      r.pipe(res);
    },
  );
  up.on("error", () => json(res, 502, { error: `${prefix} is down` }));
  req.pipe(up);
}).listen(PORTS.gateway, "127.0.0.1");

const decode = (raw) => {
  const [head, ...rest] = raw.split("\r\n\r\n");
  const unfolded = head.replace(/\r\n[ \t]+/g, " ");
  const get = (name) => unfolded.match(new RegExp(`^${name}: (.*)$`, "mi"))?.[1] ?? "";
  let body = rest.join("\r\n\r\n");
  if (/quoted-printable/i.test(raw)) {
    body = body.replace(/=\r\n/g, "").replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  }
  return { subject: get("Subject"), body: body.replace(/&amp;/g, "&") };
};

createTcp((socket) => {
  let to = "";
  let data = null;
  let buffer = "";
  const say = (line) => socket.write(`${line}\r\n`);
  say("220 inbox");
  socket.on("error", () => {});
  socket.on("data", (chunk) => {
    buffer += chunk.toString("latin1");
    for (;;) {
      if (data !== null) {
        const end = buffer.indexOf("\r\n.\r\n");
        if (end < 0) return;
        inbox.push({ to, ...decode(buffer.slice(0, end)), via: "sign-in", at: new Date().toISOString() });
        buffer = buffer.slice(end + 5);
        data = null;
        say("250 kept");
        continue;
      }
      const eol = buffer.indexOf("\r\n");
      if (eol < 0) return;
      const line = buffer.slice(0, eol);
      buffer = buffer.slice(eol + 2);
      const verb = line.slice(0, 4).toUpperCase();
      if (verb === "EHLO" || verb === "HELO") say("250 inbox");
      else if (verb === "RCPT") {
        to = line.match(/<(.+?)>/)?.[1].toLowerCase() ?? "";
        say("250 ok");
      } else if (verb === "DATA") {
        data = "";
        say("354 go on");
      } else if (verb === "QUIT") {
        say("221 bye");
        socket.end();
      } else say("250 ok");
    }
  });
}).listen(PORTS.smtp, "127.0.0.1");
