import { clerkClient, clerkMiddleware, getAuth } from "@clerk/express";
import { Liveblocks } from "@liveblocks/node";
import { ConvexHttpClient } from "convex/browser";
import cors from "cors";
import express from "express";

import { api } from "./convex/_generated/api.js";

const required = [
  "CLERK_PUBLISHABLE_KEY",
  "CLERK_SECRET_KEY",
  "CONVEX_URL",
  "LIVEBLOCKS_SECRET_KEY",
  "FRONTEND_URL",
];
const missing = required.filter((name) => !process.env[name]);
if (missing.length)
  throw new Error(`Missing in backend/.env: ${missing.join(", ")}`);

const convex = new ConvexHttpClient(process.env.CONVEX_URL);
const liveblocks = new Liveblocks({ secret: process.env.LIVEBLOCKS_SECRET_KEY });
const origin = process.env.FRONTEND_URL.replace(/\/$/, "");

const app = express();
app.use(cors({ origin }));
app.use(express.json());
app.use(clerkMiddleware({ authorizedParties: [origin] }));

app.post("/api/liveblocks-auth", async (req, res) => {
  const { userId, orgId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized." });

  const room = req.body?.room;
  if (typeof room !== "string" || !room)
    return res.status(400).json({ error: "Room is required." });

  // A missing or malformed board id makes the query throw.
  const board = await convex
    .query(api.board.get, { id: room })
    .catch(() => null);
  if (!orgId || board?.orgId !== orgId)
    return res.status(403).json({ error: "Unauthorized." });

  const user = await clerkClient.users.getUser(userId);
  const session = liveblocks.prepareSession(userId, {
    userInfo: { name: user.firstName || "Teammate", picture: user.imageUrl },
  });
  session.allow(room, session.FULL_ACCESS);

  const { status, body } = await session.authorize();
  res.status(status).type("json").send(body);
});

export default app;
