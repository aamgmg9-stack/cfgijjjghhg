
export default async function handler(req, res) {
  const code = req.query.code;

  if (!/^[A-Za-z0-9_-]{8,12}$/.test(code || "")) {
    return res.status(400).send("Invalid code");
  }

  try {
    const response = await fetch(
      `${process.env.UPSTASH_REDIS_REST_URL}/get/short:${code}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`
        }
      }
    );

    const data = await response.json();
    const target = data.result;

    if (!target) {
      return res.status(404).send("Link expired or not found");
    }

    const url = new URL(target);

    if (
      url.protocol !== "https:" ||
      url.hostname !== "api.telebotcreator.com"
    ) {
      return res.status(400).send("Invalid destination");
    }

    return res.redirect(302, target);

  } catch {
    return res.status(500).send("Internal server error");
  }
}
