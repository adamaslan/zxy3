const fs = require("fs");
const path = require("path");
const vm = require("vm");

function loadExhibitions(filePath = path.join(__dirname, "../data/exhibitions.js")) {
  const source = fs.readFileSync(filePath, "utf8");
  const cjsSource = source.replace(
    /\bexport\s+default\s+exhibitions\s*;?\s*$/,
    "module.exports = exhibitions;"
  );
  if (cjsSource === source) {
    throw new Error(`Could not find the default exhibitions export in ${filePath}`);
  }

  const loadedModule = { exports: {} };
  vm.runInNewContext(cjsSource, { module: loadedModule, exports: loadedModule.exports }, {
    filename: filePath,
  });
  return loadedModule.exports;
}

module.exports = { loadExhibitions };
