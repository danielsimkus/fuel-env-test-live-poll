import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { WebSocketServer } from "ws";
import { createPoll } from "./poll.js";

const indexHtml = await readFile(new URL("../public/index.html", import.meta.url));

export function createApp() {
  const poll = createPoll("Tabs or spaces?", ["tabs", "spaces", "whatever the formatter says"]);

  const server = createServer((req, res) => {
    if (req.url === "/" || req.url === "/index.html") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(indexHtml);
    } else if (req.url === "/health") {
      res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ ok: true, viewers: wss.clients.size }));
    } else {
      res.writeHead(404).end();
    }
  });

  const wss = new WebSocketServer({ server, path: "/ws" });
  const broadcast = () => {
    const message = JSON.stringify(poll.snapshot(wss.clients.size));
    for (const client of wss.clients) client.send(message);
  };

  wss.on("connection", (socket) => {
    broadcast();
    socket.on("message", (data) => {
      let message;
      try {
        message = JSON.parse(String(data));
      } catch {
        return;
      }
      if (message.type === "vote" && poll.vote(message.option)) broadcast();
    });
    socket.on("close", broadcast);
  });

  return server;
}
