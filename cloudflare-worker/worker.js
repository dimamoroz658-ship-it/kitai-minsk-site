const ALLOWED_ORIGINS = [
  "https://kitai-minsk-site.pages.dev",
  "https://morozchina.pages.dev",
  "https://morozchina.netlify.app"
];

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";

    if (!ALLOWED_ORIGINS.includes(origin)) {
      return json({ ok: false, error: "Origin not allowed" }, 403, "null");
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        }
      });
    }

    if (request.method !== "POST") {
      return json({ ok: false, error: "Method not allowed" }, 405, origin);
    }

    if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
      return json({ ok: false, error: "Worker is not configured" }, 500, origin);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ ok: false, error: "Invalid JSON" }, 400, origin);
    }

    const contact = typeof body.contact === "string" ? body.contact.trim() : "";
    const goal = typeof body.goal === "string" ? body.goal.trim() : "";
    const allowedGoals = [
      "Для себя",
      "Для перепродажи / бизнеса",
      "Пока изучаю варианты"
    ];

    if (!contact || contact.length > 200 || !allowedGoals.includes(goal)) {
      return json({ ok: false, error: "Invalid form data" }, 400, origin);
    }

    const text = [
      "🆕 Новая заявка MOROZCHINA",
      "",
      "Контакт: " + contact,
      "Цель: " + goal,
      "",
      "Источник: сайт MOROZCHINA"
    ].join("\n");

    try {
      const telegramResponse = await fetch(
        "https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/sendMessage",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: env.TELEGRAM_CHAT_ID,
            text
          })
        }
      );

      const result = await telegramResponse.json();
      if (!telegramResponse.ok || !result.ok) {
        return json({ ok: false, error: "Telegram delivery failed" }, 502, origin);
      }

      return json({ ok: true }, 200, origin);
    } catch {
      return json({ ok: false, error: "Notification failed" }, 502, origin);
    }
  }
};
