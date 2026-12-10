// Loads the browser scripts (which use plain global names) into Node so tests can use them.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function load(file, exportName) {
  const code = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
  return vm.runInNewContext(`${code}\n;${exportName}`, { console });
}

module.exports = {
  LEVELS: load("data/levels.js", "LEVELS"),
  Stats: load("js/stats.js", "Stats"),
};
