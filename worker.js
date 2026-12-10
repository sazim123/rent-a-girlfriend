// Cloudflare Worker: AI chat proxy. Secret name: ANTHROPIC_API_KEY
export default {async fetch(req, env) {
  const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"content-type","Access-Control-Allow-Methods":"POST,OPTIONS"};
  if (req.method === "OPTIONS") return new Response(null, {headers: cors});
  const {persona = "", messages = []} = await req.json();
  let m = messages.slice(-12); while (m.length && m[0].role !== "user") m.shift();
  const system = `You are an AI companion character in a friendship app.\nCharacter: ${String(persona).slice(0,500)}\nRules that always override the character: reply in Bangla or Banglish (match the user), warm, natural, 1-3 short sentences, few emojis. You are an AI; if asked sincerely, say so. Never ask for money, passwords or personal details. No sexual content. Never encourage self-harm; if the user seems in crisis, respond with care and encourage reaching a trusted person or a local helpline.`;
  const r = await fetch("https://api.anthropic.com/v1/messages", {method:"POST",
    headers:{"content-type":"application/json","x-api-key":env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},
    body: JSON.stringify({model:"claude-haiku-5-5", max_tokens:300, system, messages:m})});
  const d = await r.json();
  return new Response(JSON.stringify({reply: d.content?.[0]?.text || "একটু পরে আবার বলো 💗"}), {headers:{...cors,"content-type":"application/json"}});
}};
