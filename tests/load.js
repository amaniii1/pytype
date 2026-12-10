// Loads the browser scripts (which use plain global names) into Node so tests can use them.
// All files share one context, like in the browser, so store.js can see Stats and CODELAB.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const context = vm.createContext({ console, TextEncoder, TextDecoder, btoa, atob, structuredClone });
const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
for (const file of ["js/version.js", "data/levels.js", "data/codelab.js", "js/stats.js", "js/store.js"]) {
  vm.runInContext(read(file), context, { filename: file });
}
const get = (name) => vm.runInContext(name, context);

module.exports = {
  APP_VERSION: get("APP_VERSION"),
  CHANGELOG: get("CHANGELOG"),
  LEVELS: get("LEVELS"),
  TRACKS: get("TRACKS"),
  CODELAB: get("CODELAB"),
  LAB_UNITS: get("LAB_UNITS"),
  Stats: get("Stats"),
  Store: get("Store"),
};
