// Counts the places in the two tools that put a message in the corner. Reads only. node <this file>
// Fails by itself when a count moves, or when a line the note rests on is gone. Practical-pig has moved on since the recipe counted it, so it now stops at the counts.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const read = (p) => readFileSync(`/Volumes/dev/Codeberg/${p}`, "utf8");
const pig = read("practical-pig/app/pick.html"), tab = read("tabularius/src/inspect/app.js");
const n = (s, re) => [...s.matchAll(re)].length;
// a call of msg, not its definition
const msg = n(pig, /(?<!function )\bmsg\(/g);
// need(list, words) and found(guids, words) say words of their own through one msg call each
const need = n(pig, /\bneed\(/g), found = n(pig, /\bfound\(/g);
const sites = msg - 2 + need + found;
const toast = n(tab, /(?<!function )\btoast\(/g);
console.log({ msg, need, found, sites, toast });
assert.deepEqual({ msg, need, found, sites, toast }, { msg: 52, need: 11, found: 4, sites: 65, toast: 3 });
// the control: the definition must be the one occurrence the look-behind drops
assert.equal(n(pig, /\bmsg\(/g), msg + 1);
// how many of the msg calls are marked as danger (role="alert"): the last argument is `true`
const lines = pig.split("\n");
const danger = n(pig, /, true\)(?=[;}\s]|$)/gm);
console.log("lines holding msg(… , true):", lines.filter((l) => /\bmsg\(.*, true\)/.test(l)).length);
for (const s of ["but the views could not be written", "Nothing put back", "3D failed: ", "does not read as an IFC"]) assert.ok(pig.includes(s), s);
