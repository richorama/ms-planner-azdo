import crypto from "crypto";
import { addEvent } from "./eventStore.js";

export function verifySignature(secret, payload, signature) {
  const hmac = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return signature === `sha256=${hmac}`;
}

export function handleWebhook(secret) {
  return (req, res) => {
    const signature = req.headers["x-hub-signature-256"];
    const raw = JSON.stringify(req.body);

    if (!verifySignature(secret, raw, signature)) {
      return res.status(401).send("Invalid signature");
    }

    addEvent({
      type: req.headers["x-github-event"],
      body: req.body
    });

    res.sendStatus(200);
  };
}
