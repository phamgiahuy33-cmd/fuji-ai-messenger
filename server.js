const express = require("express");
const crypto = require("crypto");

const app = express();

app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("FUJI AI Messenger is running");
});

app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (
    mode === "subscribe" &&
    process.env.VERIFY_TOKEN &&
    token === process.env.VERIFY_TOKEN
  ) {
    return res.status(200).send(challenge);
  }

  res.sendStatus(403);
});

app.post("/webhook", (req, res) => {
  const secret = process.env.META_APP_SECRET;
  const signature = req.get("x-hub-signature-256");

  if (!secret || !signature || !req.rawBody) {
    return res.sendStatus(403);
  }

  const expected = "sha256=" + crypto
    .createHmac("sha256", secret)
    .update(req.rawBody)
    .digest("hex");

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);

  if (
    a.length !== b.length ||
    !crypto.timingSafeEqual(a, b)
  ) {
    return res.sendStatus(403);
  }

  if (req.body.object !== "page") {
    return res.sendStatus(404);
  }

  res.sendStatus(200);
  console.log("Verified Messenger webhook received");
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("FUJI AI Messenger started");
});
