# SURAYAI chatbot server (Cloudflare Worker)

The chat window on the site (`assets/chat.js`) sends messages here. This small server keeps
the AI key secret and answers using SURAYAI's services, packages and FAQ (in `worker.js`).

Until the server is connected, the chat window runs in **guided mode** (ready answers +
WhatsApp handoff), so the site never shows a broken chat.

## Deploy (about 10 minutes)

1. **AI key:** create an account at console.anthropic.com → add billing → API keys → Create key.
   Copy it (starts with `sk-ant-`). Keep it private.
2. **Cloudflare:** create a free account at dash.cloudflare.com.
3. **Create the Worker:** Workers & Pages → Create → Worker → name it `surayai-chat` → Deploy →
   Edit code → replace everything with the contents of `worker.js` → Deploy.
4. **Add the key:** the Worker → Settings → Variables and Secrets → Add →
   type **Secret**, name `ANTHROPIC_API_KEY`, value = your key → Deploy.
5. **Test:** open `https://surayai-chat.<your-subdomain>.workers.dev/health` — it should show
   `"ok":true` and `"key":true`.
6. **Connect the site:** in `index.html` and `en.html`, set
   `window.SURAYAI_CHAT = { endpoint: "https://surayai-chat.<your-subdomain>.workers.dev/chat" };`

## Settings (optional, as plain Variables)

- `MODEL` — default `claude-haiku-5-5` (fast and low cost).
- `ALLOWED_ORIGINS` — sites allowed to use the server, default
  `https://surayai.com,https://www.surayai.com,https://aalezz.github.io`.

## Safety built in

- The key never reaches the browser.
- Only your sites can call the server (CORS allowlist).
- Each visitor is limited to 30 messages per 10 minutes; messages are capped at 1,200
  characters and 16 turns of history.
- The assistant only talks about SURAYAI, never invents prices, and sends quotes, bookings and
  ideas to WhatsApp.

To keep costs predictable, set a monthly spend limit in the Anthropic console (Settings → Limits).

## Changing what the assistant knows

Edit the `KNOWLEDGE` text in `worker.js` (services, packages, FAQ) and deploy again.
