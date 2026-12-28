const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "..");

const orderPages = [
  {
    file: "hk2/order-cybertruck.html",
    model: "Cybertruck",
    price: "$99,990",
  },
  {
    file: "hk2/order-model-3.html",
    model: "Model 3",
    price: "$38,990",
  },
  {
    file: "hk2/order-model-s.html",
    model: "Model S",
    price: "$62,990",
  },
  {
    file: "hk2/order-model-x.html",
    model: "Model X",
    price: "$79,990",
  },
  {
    file: "hk2/order-model-y.html",
    model: "Model Y",
    price: "$52,490",
  },
];

function getAttribute(html, attribute) {
  const match = html.match(new RegExp(`${attribute}="([^"]+)"`));
  return match && match[1];
}

test("configurator checkout buttons submit the configured vehicle", () => {
  for (const page of orderPages) {
    const html = readFileSync(path.join(repoRoot, page.file), "utf8");
    assert.equal(getAttribute(html, "data-order-model"), page.model, page.file);
    assert.equal(getAttribute(html, "data-order-price"), page.price, page.file);
  }
});
