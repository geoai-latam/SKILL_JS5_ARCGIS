// snippet-messages.ts — app strings without intl.createJSONLoader/fetchMessageBundle (deprecated in 5.2).
// Files: /t9n/main_es.json, /t9n/main_en.json … Tries "es-CO", then "es", then "en".
export async function loadMessages(base: string, lang = document.documentElement.lang || navigator.language): Promise<Record<string, string>> {
  const candidates = [...new Set([lang, lang.split("-")[0], "en"])];
  for (const l of candidates) {
    const res = await fetch(`${base}/main_${l}.json`);
    if (res.ok) return (await res.json()) as Record<string, string>;
  }
  return {};
}
