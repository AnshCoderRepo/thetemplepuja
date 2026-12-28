// Dedicated translation service with in-memory caching, multi-engine AI cascade,
// and resilient upstream translation for sacred Indian languages (en, hi, te, ta).

const MAX_CACHE_SIZE = 5000;
const translationCache = new Map<string, string>();

function getCacheKey(text: string, sl: string, tl: string): string {
  return `${sl.toLowerCase()}:${tl.toLowerCase()}:${text.trim()}`;
}

function setCache(key: string, val: string) {
  if (translationCache.size >= MAX_CACHE_SIZE) {
    // Evict oldest 500 entries
    const iter = translationCache.keys();
    for (let i = 0; i < 500; i++) {
      const nextKey = iter.next().value;
      if (nextKey) translationCache.delete(nextKey);
    }
  }
  translationCache.set(key, val);
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  te: "Telugu",
  ta: "Tamil",
};

function getGeminiApiKey(): string | undefined {
  return (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_GEMINI_API_KEY ||
    process.env.GOOGLE_AI_API_KEY ||
    undefined
  );
}

function detectActualScriptLocale(text: string): "en" | "hi" | "te" | "ta" | null {
  const clean = text.trim();
  if (!clean) return null;
  if (/[\u0900-\u097F]/.test(clean) && !/[A-Za-z]/.test(clean)) return "hi";
  if (/[\u0C00-\u0C7F]/.test(clean) && !/[A-Za-z]/.test(clean)) return "te";
  if (/[\u0B80-\u0BFF]/.test(clean) && !/[A-Za-z]/.test(clean)) return "ta";
  if (/[A-Za-z]/.test(clean) && !/[\u0900-\u0D7F]/.test(clean)) return "en";
  return null;
}

function hasTranslatableWords(text: string): boolean {
  // Ignore pure numbers, URLs, emails, and single brand tokens
  const stripped = text
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/\S+@\S+\.\S+/g, "")
    .replace(/templepujasewa/gi, "")
    .trim();
  return /[A-Za-z\u0900-\u0D7F]{2,}/.test(stripped);
}

function isMeaningfulTranslation(
  input: string,
  output: string | null | undefined,
  sl: string,
  tl: string
): output is string {
  if (!output || typeof output !== "string") return false;
  const trimmedOut = output.trim();
  if (!trimmedOut) return false;
  if (/^\s*<!DOCTYPE|^\s*<html/i.test(trimmedOut)) return false;

  const cleanIn = input.trim();
  if (sl.toLowerCase() === tl.toLowerCase()) return true;
  if (!hasTranslatableWords(cleanIn)) return true;

  // Cross-script translation must not return identical text unchanged
  if (trimmedOut.toLowerCase() === cleanIn.toLowerCase()) {
    return false;
  }

  // Translating into Hindi/Telugu/Tamil must produce native Indic script when input is Latin
  if (
    (tl === "hi" || tl === "te" || tl === "ta") &&
    /[A-Za-z]{3,}/.test(cleanIn) &&
    !/[\u0900-\u0D7F]/.test(trimmedOut)
  ) {
    return false;
  }

  return true;
}

const BOOK_VERB_LEADING_REGEX =
  /^\s*book\b(?=\s+(?:now|today|online|here|your|a|an|the|sacred|vedic|temple|special|authentic|verified|certified|puja|pooja|pujas|poojas|chadhava|seva|arpan|pandit|ritual|rituals)\b)/i;

function prepareTextForMachineTranslation(text: string, sl: string): string {
  if (sl.toLowerCase() !== "en") return text;
  // Prevent Google/MyMemory from translating imperative "Book ..." as "पुस्तक" (textbook noun)
  if (BOOK_VERB_LEADING_REGEX.test(text)) {
    return text.replace(/^\s*book\b/i, "Reserve");
  }
  return text;
}

function postProcessMachineTranslation(
  translated: string,
  sl: string,
  tl: string,
  originalInput: string
): string {
  let out = translated.trim();
  if (sl.toLowerCase() === "en" && BOOK_VERB_LEADING_REGEX.test(originalInput)) {
    if (tl === "hi") {
      out = out
        .replace(/आरक्षित करें/g, "बुक करें")
        .replace(/आरक्षित/g, "बुक")
        .replace(/रिजर्व करें/g, "बुक करें")
        .replace(/रिज़र्व करें/g, "बुक करें")
        .replace(/रिजर्व/g, "बुक")
        .replace(/रिज़र्व/g, "बुक");
    } else if (tl === "te") {
      out = out.replace(/రిజర్వ్/g, "బుక్").replace(/బుక్ చేయండి చేయండి/g, "బుక్ చేయండి");
    } else if (tl === "ta") {
      out = out
        .replace(/ஒதுக்குங்கள்/g, "முன்பதிவு செய்யுங்கள்")
        .replace(/ரிசர்வ்/g, "முன்பதிவு");
    }
  }
  return out;
}

/**
 * 1. Google Gemini Flash Translation Engine (Active when GEMINI_API_KEY is present)
 */
async function translateWithGemini(
  text: string,
  sl: string,
  tl: string,
  apiKey: string
): Promise<string | null> {
  const fromLang = LANGUAGE_NAMES[sl] || sl;
  const toLang = LANGUAGE_NAMES[tl] || tl;

  const prompt = `You are an expert Vedic and Indian spiritual language translator.
Translate the following text accurately from ${fromLang} to ${toLang}.
Preserve sacred Vedic terms (such as Puja, Sankalp, Gotra, Prasad, Pandit, Chadhava, Muhurat, Hawan, Aarti), devotional warmth, and natural Indian phrasing.
Return ONLY the raw translated text with NO additional explanation, commentary, or quotes.

Text to translate:
${text}`;

  const models = ["gemini-2.5-flash", "gemini-2.0-flash"];

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 1024,
          },
        }),
        signal: AbortSignal.timeout(6000),
      });

      if (res.ok) {
        const data = await res.json();
        const candidate = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candidate && typeof candidate === "string" && candidate.trim()) {
          return candidate.trim().replace(/^["'`]|["'`]$/g, "");
        }
      }
    } catch {
      // Try next model or fallback
    }
  }
  return null;
}

/**
 * 2. Groq Llama 3.3 Translation Engine (Active when GROQ_API_KEY is present)
 */
async function translateWithGroq(
  text: string,
  sl: string,
  tl: string,
  apiKey: string
): Promise<string | null> {
  const fromLang = LANGUAGE_NAMES[sl] || sl;
  const toLang = LANGUAGE_NAMES[tl] || tl;

  const url = "https://api.groq.com/openai/v1/chat/completions";
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: `You are an expert Vedic and Indian spiritual language translator. Translate accurately from ${fromLang} to ${toLang}. Preserve sacred Vedic terms (such as Puja, Sankalp, Gotra, Prasad, Pandit, Chadhava, Muhurat). Return ONLY the translated text with NO commentary or quotes.`,
          },
          { role: "user", content: text },
        ],
        temperature: 0.1,
        max_tokens: 1024,
      }),
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (reply && typeof reply === "string" && reply.trim()) {
      return reply.trim().replace(/^["'`]|["'`]$/g, "");
    }
  } catch {
    // Fallback
  }
  return null;
}

/**
 * 2. OpenAI Translation Engine (Active when OPENAI_API_KEY is present)
 */
async function translateWithOpenAI(
  text: string,
  sl: string,
  tl: string,
  apiKey: string
): Promise<string | null> {
  const fromLang = LANGUAGE_NAMES[sl] || sl;
  const toLang = LANGUAGE_NAMES[tl] || tl;

  const url = "https://api.openai.com/v1/chat/completions";
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are an expert Vedic and spiritual translator. Translate from ${fromLang} to ${toLang}. Return ONLY the translated text.`,
          },
          { role: "user", content: text },
        ],
        temperature: 0.1,
        max_tokens: 1024,
      }),
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (reply && typeof reply === "string" && reply.trim()) {
      return reply.trim().replace(/^["'`]|["'`]$/g, "");
    }
  } catch {
    // Fallback to next engine
  }
  return null;
}

/**
 * 3. Google Chrome Extension Translation Client (Fast, high-fidelity, unblocked)
 */
async function translateWithGoogleChrome(
  text: string,
  sl: string,
  tl: string
): Promise<string | null> {
  const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${encodeURIComponent(
    sl
  )}&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text)}`;

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
        Accept: "*/*",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) return null;
    const data = await res.json();

    if (Array.isArray(data)) {
      if (typeof data[0] === "string") {
        return data.join("");
      }
      if (Array.isArray(data[0]) && typeof data[0][0] === "string") {
        // When sl=auto Google returns [[translatedText, detectedLang]] — don't concatenate the lang code.
        if (
          data[0].length === 2 &&
          typeof data[0][1] === "string" &&
          /^[a-z]{2,3}(-[A-Z]{2})?$/.test(data[0][1])
        ) {
          return data.map((item: unknown) => (Array.isArray(item) ? item[0] : item)).join("");
        }
        return data[0].map((item: unknown) => (Array.isArray(item) ? item[0] : item)).join("");
      }
    }
    if (typeof data === "string") return data;
  } catch {
    // Fallback to next engine
  }
  return null;
}

/**
 * 4. MyMemory Translation API (Resilient public translation backup)
 */
async function translateWithMyMemory(
  text: string,
  sl: string,
  tl: string
): Promise<string | null> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    text
  )}&langpair=${encodeURIComponent(sl)}|${encodeURIComponent(tl)}`;

  try {
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const translated = data?.responseData?.translatedText;
    if (translated && typeof translated === "string" && !translated.includes("MYMEMORY WARNING")) {
      return translated;
    }
  } catch {
    // Fallback to next engine
  }
  return null;
}

/**
 * 5. Google Translate Single API (GTX)
 */
async function translateWithGoogleGtx(
  text: string,
  sl: string,
  tl: string
): Promise<string | null> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
    sl
  )}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(text)}`;

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(4000),
    });

    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data) && Array.isArray(data[0])) {
      const translated = data[0].map((item: unknown[]) => item[0]).join("");
      if (translated) return translated;
    }
  } catch {
    // Fallback
  }
  return null;
}

/**
 * Translate a piece of text from source language (sl) to target language (tl).
 * Uses multi-engine AI & translation cascade:
 * 1. Cache
 * 2. Gemini Flash AI (if GEMINI_API_KEY is present)
 * 3. OpenAI GPT-4o-mini (if OPENAI_API_KEY is present)
 * 4. Google Chrome Neural Client (Fast, accurate, unblocked)
 * 5. MyMemory Neural Translation
 * 6. Google GTX fallback
 * 7. Original text if all upstream fail
 */
export async function translateText(
  text: string,
  sl: string,
  tl: string
): Promise<string> {
  const clean = text.trim();
  if (!clean) return "";

  const detectedSl = detectActualScriptLocale(clean);
  const actualSl =
    detectedSl && detectedSl !== sl.toLowerCase() && (sl.toLowerCase() === "en" || sl.toLowerCase() === "auto")
      ? detectedSl
      : sl.toLowerCase();

  if (actualSl === tl.toLowerCase()) return clean;

  if (!hasTranslatableWords(clean)) {
    return clean;
  }

  const cacheKey = getCacheKey(clean, actualSl, tl);
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey)!;
  }

  // 1. Try Gemini AI if API key is configured
  const geminiKey = getGeminiApiKey();
  if (geminiKey) {
    const aiResult = await translateWithGemini(clean, actualSl, tl, geminiKey);
    if (isMeaningfulTranslation(clean, aiResult, actualSl, tl)) {
      setCache(cacheKey, aiResult);
      return aiResult;
    }
  }

  // 2. Try Groq AI if API key is configured
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey) {
    const aiResult = await translateWithGroq(clean, actualSl, tl, groqKey);
    if (isMeaningfulTranslation(clean, aiResult, actualSl, tl)) {
      setCache(cacheKey, aiResult);
      return aiResult;
    }
  }

  // 3. Try OpenAI if API key is configured
  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    const aiResult = await translateWithOpenAI(clean, actualSl, tl, openAiKey);
    if (isMeaningfulTranslation(clean, aiResult, actualSl, tl)) {
      setCache(cacheKey, aiResult);
      return aiResult;
    }
  }

  const mtInput = prepareTextForMachineTranslation(clean, actualSl);

  // 4. Try Google Chrome Neural Client
  const rawChromeResult = await translateWithGoogleChrome(mtInput, actualSl, tl);
  const chromeResult = rawChromeResult
    ? postProcessMachineTranslation(rawChromeResult, actualSl, tl, clean)
    : null;
  if (isMeaningfulTranslation(clean, chromeResult, actualSl, tl)) {
    setCache(cacheKey, chromeResult);
    return chromeResult;
  }

  // 5. Try MyMemory Neural API
  const rawMyMemoryResult = await translateWithMyMemory(mtInput, actualSl, tl);
  const myMemoryResult = rawMyMemoryResult
    ? postProcessMachineTranslation(rawMyMemoryResult, actualSl, tl, clean)
    : null;
  if (isMeaningfulTranslation(clean, myMemoryResult, actualSl, tl)) {
    setCache(cacheKey, myMemoryResult);
    return myMemoryResult;
  }

  // 6. Try Google GTX
  const rawGtxResult = await translateWithGoogleGtx(mtInput, actualSl, tl);
  const gtxResult = rawGtxResult
    ? postProcessMachineTranslation(rawGtxResult, actualSl, tl, clean)
    : null;
  if (isMeaningfulTranslation(clean, gtxResult, actualSl, tl)) {
    setCache(cacheKey, gtxResult);
    return gtxResult;
  }

  // 7. Graceful fallback (not cached so subsequent retries can succeed)
  console.warn(`[translate-service] All translation engines exhausted for ${actualSl}->${tl}: "${clean.slice(0, 30)}..."`);
  return clean;
}

async function translateFieldsWithLLM(
  nonEmptyFields: Record<string, string>,
  sl: string,
  tl: string
): Promise<Record<string, string> | null> {
  const geminiKey = getGeminiApiKey();
  const groqKey = process.env.GROQ_API_KEY;
  const openAiKey = process.env.OPENAI_API_KEY;
  if (!geminiKey && !groqKey && !openAiKey) return null;

  const fromLang = LANGUAGE_NAMES[sl] || sl;
  const toLang = LANGUAGE_NAMES[tl] || tl;
  const instruction = `You are an expert Vedic and Indian spiritual language translator.
Translate the JSON string values below from ${fromLang} to ${toLang}.
Preserve JSON keys identically, keep sacred Vedic terms natural (Puja, Sankalp, Gotra, Prasad, Pandit, Chadhava, Muhurat, Hawan, Aarti), and translate action words like "Book" as booking/scheduling (never as textbook).
Return ONLY a valid JSON object with the exact same keys.`;

  const parseJsonMap = (raw: string | undefined): Record<string, string> | null => {
    if (!raw) return null;
    const cleaned = raw
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    try {
      const parsed = JSON.parse(cleaned) as Record<string, unknown>;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
      const out: Record<string, string> = {};
      for (const k of Object.keys(nonEmptyFields)) {
        const val = parsed[k];
        if (typeof val === "string" && isMeaningfulTranslation(nonEmptyFields[k], val, sl, tl)) {
          out[k] = val.trim();
        }
      }
      return Object.keys(out).length > 0 ? out : null;
    } catch {
      return null;
    }
  };

  if (geminiKey) {
    for (const model of ["gemini-2.5-flash", "gemini-2.0-flash"]) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [{ text: `${instruction}\n\n${JSON.stringify(nonEmptyFields)}` }],
                },
              ],
              generationConfig: {
                temperature: 0.1,
                responseMimeType: "application/json",
              },
            }),
            signal: AbortSignal.timeout(9000),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const parsed = parseJsonMap(data?.candidates?.[0]?.content?.parts?.[0]?.text);
          if (parsed) return parsed;
        }
      } catch {
        // Fallback to next engine
      }
    }
  }

  if (groqKey) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: instruction },
            { role: "user", content: JSON.stringify(nonEmptyFields) },
          ],
          temperature: 0.1,
        }),
        signal: AbortSignal.timeout(9000),
      });
      if (res.ok) {
        const data = await res.json();
        const parsed = parseJsonMap(data?.choices?.[0]?.message?.content);
        if (parsed) return parsed;
      }
    } catch {
      // Fallback
    }
  }

  if (openAiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: instruction },
            { role: "user", content: JSON.stringify(nonEmptyFields) },
          ],
          temperature: 0.1,
        }),
        signal: AbortSignal.timeout(9000),
      });
      if (res.ok) {
        const data = await res.json();
        const parsed = parseJsonMap(data?.choices?.[0]?.message?.content);
        if (parsed) return parsed;
      }
    } catch {
      // Fallback
    }
  }

  return null;
}

/**
 * Translate a dictionary of fields from source language to multiple target languages in parallel.
 */
export async function translateFields(
  fields: Record<string, string>,
  source: string,
  targets: string[]
): Promise<Record<string, Record<string, string>>> {
  const keys = Object.keys(fields);
  const nonEmptyFields: Record<string, string> = {};
  for (const k of keys) {
    const val = (fields[k] || "").trim();
    if (val) nonEmptyFields[k] = val;
  }

  const results: Record<string, Record<string, string>> = {};

  await Promise.all(
    targets.map(async (tl) => {
      results[tl] = {};
      if (Object.keys(nonEmptyFields).length === 0) return;

      const batchMap = await translateFieldsWithLLM(nonEmptyFields, source, tl);
      if (batchMap) {
        for (const [k, translatedVal] of Object.entries(batchMap)) {
          results[tl][k] = translatedVal;
          setCache(getCacheKey(nonEmptyFields[k], source, tl), translatedVal);
        }
      }

      await Promise.all(
        keys.map(async (k) => {
          const val = (fields[k] || "").trim();
          if (!val) {
            results[tl][k] = "";
            return;
          }
          if (!results[tl][k]) {
            results[tl][k] = await translateText(val, source, tl);
          }
        })
      );
    })
  );

  return results;
}
