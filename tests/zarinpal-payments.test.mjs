import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(path, "utf8");

test("zarinpal routes are wired through the central PHP gateway and never trust browser amounts", () => {
  const payments = read("api/lib/payments.php");
  const routes = read("api/lib/routes/public_routes.php");
  const core = read("api/lib/core.php");

  assert.match(routes, /require_once dirname\(__DIR__\) \. '\/payments\.php';/);
  assert.match(routes, /handle_payment_routes\(\$method, \$subPath, \$query\)/);
  assert.match(core, /CREATE TABLE IF NOT EXISTS rozie_payments/);

  // Amount comes from the server content, never from the request.
  assert.match(payments, /find_education_by_slug\(get_content\(\), \$slug\)/);
  assert.doesNotMatch(payments, /\$query\[['"]amount['"]\]/);
  assert.match(payments, /ZARINPAL_MIN_TOMAN/);
});

test("access is granted only after a server-side verify returns 100 or 101", () => {
  const payments = read("api/lib/payments.php");
  assert.match(payments, /\$code === 100 \|\| \$code === 101/);
  assert.match(payments, /payment_grant_reservation\(\(string\)\$payment\['reservation_id'\]\)/);
  // The verify uses the amount stored when the payment was created.
  assert.match(payments, /'amount' => \(int\)\$payment\['amount'\]/);
  // A repeated callback for an already paid authority is treated as success, not failure.
  assert.match(payments, /if \(\$payment\['status'\] === 'paid'\)/);
});

test("enroll uses the automatic checkout only when a merchant id is configured", () => {
  const routes = read("api/lib/routes/public_routes.php");
  assert.match(routes, /if \(\$paymentDue && zarinpal_enabled\(\)\) \{/);
  assert.match(routes, /\/api\/payments\/zarinpal\/start\?reservation=/);
});

test("merchant id and sandbox flag are read from server settings, not committed secrets", () => {
  const payments = read("api/lib/payments.php");
  assert.match(payments, /getenv\(\$key\)/);
  const config = read("api/config.php");
  assert.doesNotMatch(config, /ZARINPAL_MERCHANT_ID/);
});
