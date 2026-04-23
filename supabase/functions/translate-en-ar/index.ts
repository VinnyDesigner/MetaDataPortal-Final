// Edge function: translate English text to Arabic (and vice-versa) via Lovable AI Gateway.
// Accepts { texts: string[], target?: "ar" | "en" } and returns { translations: string[] }.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { texts, target = "ar" } = await req.json();
    if (!Array.isArray(texts) || texts.length === 0) {
      return new Response(JSON.stringify({ translations: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "LOVABLE_API_KEY missing" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const targetLang = target === "en" ? "English" : "Arabic";
    const sourceLang = target === "en" ? "Arabic" : "English";

    const prompt = `Translate each of the following ${sourceLang} terms to ${targetLang}. ` +
      `Return ONLY a JSON array of strings, same length and order as input. No explanations.\n\n` +
      `Input: ${JSON.stringify(texts)}`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-lite",
        messages: [
          { role: "system", content: "You are a precise translator. Output only valid JSON arrays of strings." },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return new Response(JSON.stringify({ error: "AI gateway error", detail: errText }), {
        status: res.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await res.json();
    const content: string = data?.choices?.[0]?.message?.content ?? "[]";

    // Extract JSON array from possible code fences
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    let translations: string[] = [];
    try {
      translations = JSON.parse(jsonMatch ? jsonMatch[0] : content);
    } catch {
      translations = texts.map(() => "");
    }

    // Pad/truncate to match input length
    while (translations.length < texts.length) translations.push("");
    translations = translations.slice(0, texts.length).map((t) => String(t ?? ""));

    return new Response(JSON.stringify({ translations }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
