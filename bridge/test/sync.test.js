import assert from "node:assert/strict";
import { test } from "node:test";

import { chooseSource, fingerprint, isAllowedOrigin } from "../src/sync.js";

test("fingerprint ignores outputs and run counts but not source", () => {
  const nb = (source, outputs) => ({ cells: [{ cell_type: "code", source, outputs, execution_count: outputs.length }] });
  assert.equal(fingerprint(nb("a = 1", [])), fingerprint(nb(["a ", "= 1"], [{}])));
  assert.notEqual(fingerprint(nb("a = 1", [])), fingerprint(nb("a = 2", [])));
});

test("chooseSource", () => {
  const draft = { content: {}, at: "t1" };
  const stored = { owner: "me", fp: "x", at: "t1" };
  const cases = [
    ["first visit, nothing saved", { stored: null, localFp: "x", draft: null }, "local"],
    ["new computer", { stored: null, localFp: "x", draft }, "draft"],
    ["nothing changed", { stored, localFp: "x", draft }, "draft"],
    ["unsaved edits here", { stored, localFp: "y", draft }, "local"],
    ["saved from another computer", { stored, localFp: "y", draft: { content: {}, at: "t2" } }, "draft"],
    ["another student's copy, no draft", { stored: { ...stored, owner: "other" }, localFp: "y", draft: null }, "original"],
    ["another student's copy, own draft", { stored: { ...stored, owner: "other" }, localFp: "y", draft }, "draft"],
  ];
  for (const [name, input, want] of cases) assert.equal(chooseSource({ owner: "me", ...input }), want, name);
});

test("isAllowedOrigin", () => {
  assert.ok(isAllowedOrigin("https://datacube.az", "lab.datacube.az"));
  assert.ok(isAllowedOrigin("http://localhost:3000", "localhost"));
  assert.ok(!isAllowedOrigin("http://localhost:3000", "lab.datacube.az"));
  assert.ok(!isAllowedOrigin("https://datacube.az.evil.example", "lab.datacube.az"));
});
