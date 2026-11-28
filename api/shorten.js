import { randomBytes } from "node:crypto";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST required" });
  }

  if (
    req.headers.authorization !==
    `Bearer ${process.env.SHORTENER_API_KEY}`
  ) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const { url } = req.body || {};

    if (typeof url !== "string" || url.length > 2048) {
      return res.status(400).json({ error: "Invalid URL" });
    }

    const target = new URL(url);

    if (
      target.protocol !== "https:" ||
      target.hostname !== "api.telebotcreator.com" ||
      target.username ||
      target.password
    ) {
      return res.status(400).json({ error: "Invalid webhook URL" });
    }

    const code = randomBytes(6).toString("base64url");

    const response = await fetch(
      `${process.env.UPSTASH_REDIS_REST_URL}/set/short:${code}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,
          "Content-Type": "text/plain"
        },
        body: target.toString() 
      }
    );

    if (!response.ok) {
      throw new Error("Storage failed");
    }

    await fetch(
      `${process.env.UPSTASH_REDIS_REST_URL}/expire/short:${code}/2592000`,
      {
        headers: {
          Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`
        }
      }
    );

    return res.status(200).json({
      success: true,
      short_url: `${process.env.BASE_URL}/s/${code}`,
      expires_in: 2592000
    });

  } catch {
    return res.status(400).json({
      error: "Could not create short link"
    });
  }
		  }
