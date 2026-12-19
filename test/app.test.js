import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import WebSocket from "ws";
import { createApp } from "../src/app.js";
import { createPoll } from "../src/poll.js";

test("poll ignores unknown options", () => {
  const poll = createPoll("q", ["a", "b"]);
  assert.equal(poll.vote("c"), false);
  assert.equal(poll.vote("a"), true);
  assert.deepEqual(poll.snapshot(1).votes, { a: 1, b: 0 });
});

let server;
let url;
before(async () => {
  server = createApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  url = `ws://127.0.0.1:${server.address().port}/ws`;
});
after(() => server.close());

function nextState(socket, predicate) {
  return new Promise((resolve) => {
    socket.on("message", function onMessage(data) {
      const state = JSON.parse(String(data));
      if (predicate(state)) {
        socket.off("message", onMessage);
        resolve(state);
      }
    });
  });
}

test("a vote from one viewer reaches every viewer", async () => {
  const alice = new WebSocket(url);
  const aliceSeesTwo = nextState(alice, (s) => s.viewers === 2);
  await once(alice, "open");
  const bob = new WebSocket(url);
  await once(bob, "open");
  await aliceSeesTwo;

  const bobSeesVote = nextState(bob, (s) => s.votes.tabs === 1);
  alice.send(JSON.stringify({ type: "vote", option: "tabs" }));
  const state = await bobSeesVote;
  assert.equal(state.question, "Tabs or spaces?");

  alice.close();
  bob.close();
});
