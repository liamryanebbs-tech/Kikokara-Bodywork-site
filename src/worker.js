// Serves the static site and emails registration-form submissions to Liam.
// Only requests to /api/* reach this code; everything else is served from public/.

const TO = "liam.ryan.ebbs@gmail.com";
const FROM = { email: "forms@liamebbs.com", name: "kikokara website" };

// Field names from the registration form, with the labels shown on the page.
const LABELS = {
  name: "Name",
  "g960-email": "Email",
  "g960-previousexperiencewithmovementstudiesbodyworkanyotherrelevantfields":
    "Previous experience with movement studies / bodywork / other relevant fields",
  "g960-whydoyouwanttojointhistrainingwhatdoyouhopetolearnexperiencediscover":
    "Why do you want to join this training? What do you hope to learn / experience / discover?",
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

async function register(request, env) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, error: "Could not read the form." }, 400);
  }

  // Spam trap: a hidden box that people never fill in.
  if ((form.get("ak_hp_textarea") || "").toString().trim()) {
    return json({ ok: true });
  }

  const value = (k) => (form.get(k) || "").toString().trim().slice(0, 5000);
  const name = value("name");
  const email = value("g960-email");
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: "Please add your name and a valid email address." }, 400);
  }

  const page = value("page") || "registration form";
  const lines = Object.entries(LABELS).map(([k, label]) => `${label}:\n${value(k) || "-"}`);
  const text = `New registration from the website (${page}).\n\n${lines.join("\n\n")}\n`;

  try {
    await env.EMAIL.send({
      to: TO,
      from: FROM,
      replyTo: email,
      subject: `New registration: ${name}`,
      text,
    });
  } catch (err) {
    console.error("Email send failed", err && err.code, err && err.message);
    return json({ ok: false, error: "Sorry, the form could not be sent. Please email liam.ryan.ebbs@gmail.com directly." }, 502);
  }
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/register") {
      if (request.method !== "POST") return json({ ok: false }, 405);
      return register(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
