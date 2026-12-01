// RealHunt Score back-test. Usage: node extension/tools/backtest.js sold.txt [sale|rent] [--grid]
// data, one home per line: id|price|sqft|beds|baths|homeType|lat|lng|zestimate|dateSold|zip|yearBuilt
// 5-fold cross-validation: the model never sees the home it prices. Prints the median error, the share within ±10 % and
// ±20 %, the bias and how often the range we show (fair ± u) contains the real price.
global.window = global; global.chrome = { i18n: { getUILanguage: () => "en" } };
const path = require("path"), fs = require("fs");
const dir = path.join(__dirname, "..", "realhunt-score", "src");
require(path.join(dir, "score.js")); require(path.join(dir, "model.js")); require(path.join(__dirname, "backtest-core.js"));
const rows = window.RHB.parse(fs.readFileSync(process.argv[2], "utf8"), process.argv[3] || "sale");
console.log("homes:", rows.length);
console.log("current", JSON.stringify(window.RHB.run(window.RHS, rows, { K: 8, KM: 4, LAMBDA: 1.5 })));
if (process.argv.includes("--grid")) console.log("best", JSON.stringify(window.RHB.grid(window.RHS, rows)));
