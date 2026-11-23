// WS24 HB-ZXY-ARCHIVE-01: isolated runner for the archive page test.
// Uses next/jest (SWC) for JSX so the shared jest.config.js and its
// node-only suite stay unchanged. Run: npx jest -c tests/ws24-archive.jest.config.js
const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: "./" });

module.exports = createJestConfig({
  rootDir: "..",
  testEnvironment: "jsdom",
  roots: ["<rootDir>/tests"],
  testMatch: ["**/ws24-archive.test.js"],
});
