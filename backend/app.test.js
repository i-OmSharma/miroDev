import assert from "node:assert";
import { test } from "node:test";

Object.assign(process.env, {
  CLERK_PUBLISHABLE_KEY: `pk_test_${Buffer.from("example.clerk.accounts.dev$").toString("base64")}`,
  CLERK_SECRET_KEY: "sk_test_dummy",
  CONVEX_URL: "https://example.convex.cloud",
  LIVEBLOCKS_SECRET_KEY: "sk_dummy",
  FRONTEND_URL: "http://localhost:5173",
});

test("liveblocks-auth rejects a request without a session", async () => {
  const { default: app } = await import("./app.js");
  const server = app.listen(0);
  try {
    const res = await fetch(
      `http://localhost:${server.address().port}/api/liveblocks-auth`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ room: "x" }),
      },
    );
    assert.strictEqual(res.status, 401);
  } finally {
    server.close();
  }
});
