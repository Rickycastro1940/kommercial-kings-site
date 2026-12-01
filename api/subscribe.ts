export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GETRESPONSE_API_KEY;
  const listToken = process.env.GETRESPONSE_LIST_TOKEN;

  if (!apiKey || !listToken) {
    return res.status(500).json({
      error: "GetResponse is not configured yet. Add GETRESPONSE_API_KEY and GETRESPONSE_LIST_TOKEN in Vercel Environment Variables."
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || "").trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    const payload: Record<string, unknown> = {
      email,
      campaign: { campaignId: listToken.trim() }
    };
    if (name) payload.name = name;

    const grResponse = await fetch("https://api.getresponse.com/v3/contacts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Auth-Token": `api-key ${apiKey.trim()}`
      },
      body: JSON.stringify(payload)
    });

    if (grResponse.status === 202 || grResponse.ok) {
      return res.status(200).json({
        ok: true,
        message: "You're in! Watch your inbox for our twice-weekly promo specials."
      });
    }

    const errorData = await grResponse.json().catch(() => ({}));
    if (grResponse.status === 409) {
      return res.status(200).json({
        ok: true,
        alreadySubscribed: true,
        message: "You're already on the Kommercial Kings list!"
      });
    }

    console.error("GetResponse error:", JSON.stringify(errorData));
    return res.status(grResponse.status).json({
      error: errorData?.context?.[0]?.message || errorData?.message || "Couldn't complete signup right now. Please try again."
    });
  } catch {
    return res.status(500).json({ error: "Unexpected error. Please try again in a moment." });
  }
}
