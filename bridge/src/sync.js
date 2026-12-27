// Rules for keeping the browser copy of a notebook and the platform's saved
// draft in step. No JupyterLab imports, so they run under `node --test`.

const PLATFORM_ORIGINS = ["https://datacube.az", "https://www.datacube.az"];

/** Only the platform may talk to the lab. A local dev server is trusted only
 * by a lab that is itself running locally. */
export function isAllowedOrigin(origin, labHostname) {
  if (PLATFORM_ORIGINS.includes(origin)) return true;
  return labHostname === "localhost" && /^http:\/\/localhost:\d+$/.test(origin);
}

/** What the student wrote, ignoring outputs and run counters. */
export function fingerprint(notebook) {
  const text = JSON.stringify(
    (notebook.cells ?? []).map((c) => [c.cell_type, Array.isArray(c.source) ? c.source.join("") : c.source]),
  );
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
  return `${text.length}:${hash}`;
}

/**
 * Which notebook to show when a lesson opens.
 *  stored: {owner, fp, at} remembered in this browser from the last save, or null
 *  owner:  the signed-in student
 *  draft:  {content, at} saved on the platform, or null
 * Returns "local" (keep the browser copy and save it), "draft" or "original".
 */
export function chooseSource({ stored, owner, localFp, draft }) {
  // Somebody else worked on this computer: never show or upload their copy.
  if (stored && stored.owner !== owner) return draft ? "draft" : "original";
  if (!draft) return "local";
  if (!stored) return "draft";
  const editedHere = localFp !== stored.fp;
  const savedElsewhere = draft.at !== stored.at;
  return editedHere && !savedElsewhere ? "local" : "draft";
}
