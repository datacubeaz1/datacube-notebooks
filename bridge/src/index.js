import { INotebookTracker } from "@jupyterlab/notebook";

import { chooseSource, fingerprint, isAllowedOrigin } from "./sync.js";

const CHANGE_DELAY_MS = 2000;

// Read at load: the lab drops ?path= from the address once it opens the file.
const REQUESTED_PATH = new URLSearchParams(window.location.search).get("path");

/** The notebook named in the lab URL (?path=…), once it has loaded. */
async function requestedNotebook(tracker) {
  if (!REQUESTED_PATH) return null;
  const find = () => tracker.find((panel) => panel.context.path === REQUESTED_PATH);
  const panel =
    find() ??
    (await new Promise((resolve) => {
      const check = () => {
        const found = find();
        if (!found) return;
        tracker.widgetAdded.disconnect(check);
        resolve(found);
      };
      tracker.widgetAdded.connect(check);
    }));
  await panel.context.ready;
  return panel;
}

/** The notebook as published, from the lab's static files. */
async function originalNotebook(path) {
  const response = await fetch(new URL(`../files/${path}`, window.location.href), { cache: "no-cache" });
  if (!response.ok) throw new Error(`original notebook: ${response.status}`);
  return response.json();
}

function start(tracker) {
  if (window.parent === window) return; // opened in its own tab: nothing to talk to

  let origin = null;
  let panel = null;
  let session = null; // {owner, key} once the platform has sent "open"
  let applying = false;
  let timer = 0;
  let revision = 0;
  const sent = new Map(); // revision -> fingerprint, until the platform confirms it

  const post = (message) => window.parent.postMessage({ source: "datacube-lab", ...message }, origin);
  const current = () => panel.context.model.toJSON();
  const readStored = () => {
    try {
      return JSON.parse(window.localStorage.getItem(session.key));
    } catch {
      return null;
    }
  };
  const remember = (fp, at) => window.localStorage.setItem(session.key, JSON.stringify({ owner: session.owner, fp, at }));

  function sendChange() {
    window.clearTimeout(timer);
    const content = current();
    sent.set(++revision, fingerprint(content));
    post({ type: "change", revision, content });
    panel.context.save().catch((error) => console.warn("datacube bridge: local save failed", error));
  }

  function changed() {
    if (applying || !session) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(sendChange, CHANGE_DELAY_MS);
  }

  function replace(content) {
    applying = true;
    try {
      panel.context.model.fromJSON(content);
    } finally {
      applying = false;
    }
  }

  async function open({ owner, draft }) {
    session = { owner, key: `datacube:sync:${panel.context.path}` };
    const stored = readStored();
    const source = chooseSource({ stored, owner, localFp: fingerprint(current()), draft });
    if (source === "draft") {
      replace(draft.content);
      remember(fingerprint(draft.content), draft.at);
      await panel.context.save();
    } else if (source === "original") {
      replace(await originalNotebook(panel.context.path));
      remember(fingerprint(current()), null);
      await panel.context.save();
    } else {
      // Keep the browser copy; upload it if the platform doesn't have it yet.
      const localFp = fingerprint(current());
      if (!draft && !stored) {
        const original = await originalNotebook(panel.context.path);
        if (fingerprint(original) !== localFp) sendChange();
      } else if (!draft || localFp !== stored?.fp) {
        sendChange();
      }
    }
    panel.context.model.contentChanged.connect(changed);
    post({ type: "opened" });
  }

  window.addEventListener("message", async (event) => {
    if (event.source !== window.parent || !isAllowedOrigin(event.origin, window.location.hostname)) return;
    const message = event.data;
    if (message?.source !== "datacube") return;
    origin = event.origin;
    try {
      if (message.type === "hello") {
        panel ??= await requestedNotebook(tracker);
        if (panel) post({ type: "ready" });
      } else if (!panel) {
        return;
      } else if (message.type === "open" && !session) {
        await open(message);
      } else if (message.type === "saved" && session && sent.has(message.revision)) {
        remember(sent.get(message.revision), message.at);
        sent.delete(message.revision);
      } else if (message.type === "get") {
        post({ type: "notebook", id: message.id, content: current() });
      } else if (message.type === "reset" && session) {
        replace(await originalNotebook(panel.context.path));
        sendChange();
      }
    } catch (error) {
      console.warn("datacube bridge:", error);
      post({ type: "error", during: message.type });
    }
  });
}

export default {
  id: "datacube-bridge:plugin",
  autoStart: true,
  requires: [INotebookTracker],
  activate: (_app, tracker) => start(tracker),
};
