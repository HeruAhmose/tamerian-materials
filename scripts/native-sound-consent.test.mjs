import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { soundEngine as engine } from "../client/src/lib/soundEngine.ts";

// This fixture is solely a connection and consent state recorder. No real
// AudioContext, oscillator, audio buffer, generated samples, or playback.
let contexts, nextState, cues;
class FakeContext {
  constructor() {
    this.state = nextState;
    this.currentTime = 1;
    this.destination = {};
    this.nodes = [];
    this.resumeCalls = 0;
    this.closeCalls = 0;
    contexts.push(this);
  }
  createGain() {
    const gain = {
      value: 0,
      cancelScheduledValues() {},
      setValueAtTime(value) {
        this.value = value;
      },
      setTargetAtTime(value) {
        this.target = value;
      },
    };
    const bus = {
      gain,
      connected: false,
      connect() {
        this.connected = true;
        return this;
      },
      disconnect() {
        this.connected = false;
      },
    };
    this.nodes.push(bus);
    return bus;
  }
  resume() {
    this.resumeCalls++;
    return new Promise((resolve, reject) => {
      this.resolveResume = () => {
        this.state = "running";
        resolve();
      };
      this.rejectResume = reject;
    });
  }
  close() {
    this.closeCalls++;
    this.state = "closed";
    return Promise.resolve();
  }
}
beforeEach(() => {
  engine.destroy();
  contexts = [];
  nextState = "running";
  cues = [];
  globalThis.AudioContext = FakeContext;
  // Replace only the cue dispatch callback. Existing sound content does not run.
  engine._click = () => cues.push("click");
});
afterEach(() => {
  engine.destroy();
  delete globalThis.AudioContext;
});

test("default off and ordinary interactions never create a graph", () => {
  engine.play("click");
  assert.equal(engine.muted, true);
  assert.equal(engine.initialized, false);
  assert.equal(contexts.length, 0);
  assert.deepEqual(cues, []);
});

test("current explicit opt-in connects; opt-out disconnects and zeros synchronously", async () => {
  assert.equal(await engine.setMuted(false), false);
  assert.equal(engine.initialized, true);
  const old = contexts[0],
    bus = old.nodes[0];
  assert.equal(bus.connected, true);
  engine.play("click");
  assert.deepEqual(cues, ["click"]);
  const muting = engine.setMuted(true);
  assert.equal(engine.muted, true);
  assert.equal(bus.connected, false);
  assert.equal(bus.gain.value, 0);
  assert.equal(old.closeCalls, 1);
  engine.play("click");
  assert.deepEqual(cues, ["click"]);
  assert.equal(await muting, true);
});

test("rapid re-opt-in cannot reconnect the prior graph", async () => {
  await engine.setMuted(false);
  const old = contexts[0],
    bus = old.nodes[0];
  await engine.setMuted(true);
  await engine.setMuted(false);
  assert.equal(contexts.length, 2);
  assert.equal(bus.connected, false);
  assert.equal(old.closeCalls, 1);
  assert.equal(contexts[1].nodes[0].connected, true);
});

test("pending resume is not consent; revoke and stale settlement never reconnect", async () => {
  nextState = "suspended";
  const first = engine.setMuted(false),
    old = contexts[0];
  assert.equal(engine.muted, true);
  assert.equal(old.nodes.length, 0);
  engine.play("click");
  assert.deepEqual(cues, []);
  await engine.setMuted(true);
  nextState = "running";
  await engine.setMuted(false);
  old.resolveResume();
  await first;
  assert.equal(old.nodes.length, 0);
  assert.equal(old.closeCalls, 1);
  assert.equal(engine.muted, false);
  assert.equal(contexts[1].nodes[0].connected, true);
});

test("denied resume fails closed without an initialized graph", async () => {
  nextState = "suspended";
  const enabling = engine.setMuted(false);
  contexts[0].rejectResume(Error("fixture denied"));
  assert.equal(await enabling, true);
  assert.equal(engine.muted, true);
  assert.equal(engine.initialized, false);
  assert.equal(contexts[0].nodes.length, 0);
  assert.equal(contexts[0].closeCalls, 1);
  assert.deepEqual(cues, []);
});

test("ordinary callback while unexpectedly suspended never resumes or dispatches", async () => {
  await engine.setMuted(false);
  contexts[0].state = "suspended";
  engine.play("click");
  assert.equal(contexts[0].resumeCalls, 0);
  assert.deepEqual(cues, []);
});

test("destroy during resume cancels intent even after delayed success", async () => {
  nextState = "suspended";
  const pending = engine.setMuted(false),
    old = contexts[0];
  engine.destroy();
  old.resolveResume();
  await pending;
  assert.equal(old.nodes.length, 0);
  assert.equal(engine.muted, true);
  assert.equal(engine.initialized, false);
});
