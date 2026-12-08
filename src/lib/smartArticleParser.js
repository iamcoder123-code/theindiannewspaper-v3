export const DESK_CATEGORIES = [
  "DAILY",
  "POLITICS",
  "TECHNOLOGY",
  "WORLD",
  "HEALTH",
  "ENTERTAINMENT",
];

const CATEGORY_KEYWORD_MAP = [
  {
    desk: "HEALTH",
    keywords: [
      "health",
      "food",
      "nutrition",
      "fruit",
      "diet",
      "fitness",
      "wellness",
      "medical",
      "doctor",
      "medicine",
      "lifestyle",
      "ayurveda",
      "स्वास्थ्य",
      "खानपान",
      "पोषण",
    ],
  },
  {
    desk: "TECHNOLOGY",
    keywords: [
      "tech",
      "technology",
      "ai",
      "software",
      "hardware",
      "gadget",
      "mobile",
      "smartphone",
      "laptop",
      "gaming",
      "game",
      "science",
      "space",
      "cyber",
      "internet",
      "app",
      "तकनीक",
      "टेक",
    ],
  },
  {
    desk: "POLITICS",
    keywords: [
      "politics",
      "political",
      "election",
      "parliament",
      "government",
      "govt",
      "policy",
      "minister",
      "bjp",
      "congress",
      "aap",
      "samajwadi",
      "राजनीति",
      "चुनाव",
    ],
  },
  {
    desk: "ENTERTAINMENT",
    keywords: [
      "entertainment",
      "movie",
      "movies",
      "film",
      "cinema",
      "bollywood",
      "hollywood",
      "netflix",
      "ott",
      "web series",
      "series",
      "music",
      "celebrity",
      "tv",
      "trailer",
      "मनोरंजन",
      "सिनेमा",
    ],
  },
  {
    desk: "WORLD",
    keywords: [
      "world",
      "global",
      "international",
      "foreign",
      "usa",
      "america",
      "china",
      "russia",
      "europe",
      "pakistan",
      "middle east",
      "geopolitics",
      "विश्व",
      "अंतरराष्ट्रीय",
    ],
  },
  {
    desk: "DAILY",
    keywords: [
      "daily",
      "india",
      "national",
      "breaking",
      "news",
      "crime",
      "court",
      "sports",
      "cricket",
      "business",
      "economy",
      "weather",
      "delhi",
      "दैनिक",
      "देश",
    ],
  },
];

export function mapToDeskCategory(rawValue = "") {
  const cleaned = String(rawValue || "").trim();
  if (!cleaned) return null;

  const upper = cleaned.toUpperCase();
  if (DESK_CATEGORIES.includes(upper)) {
    return { desk: upper, raw: cleaned, mapped: false };
  }

  const lower = cleaned.toLowerCase();
  for (const group of CATEGORY_KEYWORD_MAP) {
    if (group.keywords.some((kw) => lower.includes(kw))) {
      return { desk: group.desk, raw: cleaned, mapped: true };
    }
  }

  return { desk: "DAILY", raw: cleaned, mapped: true };
}

export function hasSmartArticleTags(text = "") {
  if (!text) return false;
  return (
    /<title>[\s\S]*?<\/title>/i.test(text) ||
    /<category>[\s\S]*?<\/category>/i.test(text) ||
    /(?:^|[\s\n])category\s+[^\n]{1,45}?\s+category(?=$|[\s\n.,!?;।])/i.test(text) ||
    /<subline>[\s\S]*?<\/subline>/i.test(text) ||
    /(?:^|[\s\n])subline\s+[\s\S]+?\s+subline(?=$|[\s\n.,!?;।])/i.test(text) ||
    /<summary>[\s\S]*?<\/summary>/i.test(text) ||
    /(?:^|[\s\n])summary\s+[\s\S]+?\s+summary(?=$|[\s\n.,!?;।])/i.test(text)
  );
}

export function parseSmartArticleDraft(rawInput = "") {
  let content = String(rawInput || "").replace(/\r\n/g, "\n");
  const detected = {
    title: "",
    category: null,
    hindiSubline: "",
    summary: "",
  };

  // 1. <title>...</title> — Extract & remove entire line/tag
  const titleMatch = content.match(/<title>\s*([\s\S]*?)\s*<\/title>/i);
  if (titleMatch) {
    detected.title = titleMatch[1].replace(/\s+/g, " ").trim();
    content = content.replace(/[ \t]*<title>\s*[\s\S]*?\s*<\/title>[ \t]*\n?/i, "");
  }

  // 2. <category>...</category> OR Category ... Category — Extract, map & remove completely
  const xmlCatMatch = content.match(/<category>\s*([\s\S]*?)\s*<\/category>/i);
  if (xmlCatMatch) {
    detected.category = mapToDeskCategory(xmlCatMatch[1]);
    content = content.replace(
      /[ \t]*<category>\s*[\s\S]*?\s*<\/category>[ \t]*\n?/i,
      ""
    );
  } else {
    const wordCatMatch = content.match(
      /(?:^|[\s\n])category\s+([^\n]{1,45}?)\s+category(?=$|[\s\n.,!?;।])/i
    );
    if (wordCatMatch) {
      detected.category = mapToDeskCategory(wordCatMatch[1]);
      content = content.replace(
        /[ \t]*category\s+[^\n]{1,45}?\s+category[ \t]*\n?/i,
        ""
      );
    }
  }

  // 3. <subline>...</subline> (removes tag) OR inline subline ... subline (strips wrapper, keeps clean sentence)
  const xmlSublineMatch = content.match(/<subline>\s*([\s\S]*?)\s*<\/subline>/i);
  if (xmlSublineMatch) {
    detected.hindiSubline = xmlSublineMatch[1].replace(/\s+/g, " ").trim();
    content = content.replace(
      /[ \t]*<subline>\s*[\s\S]*?\s*<\/subline>[ \t]*\n?/i,
      ""
    );
  } else {
    const inlineSublineMatch = content.match(
      /(^|[\s\n])subline\s+([\s\S]+?)\s+subline(?=$|[\s\n.,!?;।])/i
    );
    if (inlineSublineMatch) {
      const cleanLine = inlineSublineMatch[2].replace(/\s+/g, " ").trim();
      detected.hindiSubline = cleanLine;
      content = content.replace(
        /(^|[\s\n])subline\s+([\s\S]+?)\s+subline(?=$|[\s\n.,!?;।])/i,
        `$1${cleanLine}`
      );
    }
  }

  // 4. <summary>...</summary> (removes tag) OR inline Summary ... Summary (strips wrapper, keeps clean sentence)
  const xmlSummaryMatch = content.match(/<summary>\s*([\s\S]*?)\s*<\/summary>/i);
  if (xmlSummaryMatch) {
    detected.summary = xmlSummaryMatch[1].replace(/\s+/g, " ").trim();
    content = content.replace(
      /[ \t]*<summary>\s*[\s\S]*?\s*<\/summary>[ \t]*\n?/i,
      ""
    );
  } else {
    const inlineSummaryMatch = content.match(
      /(^|[\s\n])summary\s+([\s\S]+?)\s+summary(?=$|[\s\n.,!?;।])/i
    );
    if (inlineSummaryMatch) {
      const cleanSummary = inlineSummaryMatch[2].replace(/\s+/g, " ").trim();
      detected.summary = cleanSummary;
      content = content.replace(
        /(^|[\s\n])summary\s+([\s\S]+?)\s+summary(?=$|[\s\n.,!?;।])/i,
        `$1${cleanSummary}`
      );
    }
  }

  // Clean up extra blank lines left behind after removing metadata lines
  const cleanContent = content
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const hasMatches = Boolean(
    detected.title ||
      detected.category ||
      detected.hindiSubline ||
      detected.summary
  );

  return {
    hasMatches,
    cleanContent,
    ...detected,
  };
}

export const AI_WRITER_PROMPT_TEMPLATE = `Tum The Indian Newspaper (New Delhi) ke senior editorial journalist ho. Diye gaye topic par fact-checked, crisp, subtle magazine-style Hindi news report likho.

EXACT AUTO-FILL TAGS (must follow):
1. Sabse top par headline:
<title>Crisp aur authoritative Hindi headline</title>

2. Agli line par category (DAILY, POLITICS, TECHNOLOGY, WORLD, HEALTH, ya ENTERTAINMENT):
Category DAILY Category

3. Pehle paragraph ke andar sabse strong 1-line hook ke aage-peeche "subline" lagao:
subline Yahan sharp 1-line subline aayegi subline

4. Report ke andar best 1-2 line overview ke aage-peeche "Summary" lagao:
Summary Yahan clean summary aayegi Summary

5. Report me sirf 1 sabse impactful statement ya bayan ko "double quotes" me likho (website use auto pull-quote banayegi).

CLEAN EDITORIAL STRUCTURE RULES (taki article kabhi bikhra hua na lage):
- "Namaskar dosto", "Aaj hum janenge", ya YouTube-style intros BILKUL mat likho. Seedha sharp newsroom lead paragraph se shuru karo.
- Har paragraph 2 se 4 crisp lines ka rakho (1-1 line ke toote hue paragraphs mat banao).
- Report ko 3 se 5 clear sections me baanto aur har section ke liye ## Heading use karo (taki sidebar me automatic Table of Contents ban sake).
- Agar data, specs, ya nutrition facts hon toh sirf 1 clean Markdown table (| Vishay | Jankari |) banao — top par nahi, sahi section ke andar.
- Key points ke liye 3–5 clean bullet points (- ) use karo.
- Bold (**...**) sirf important numbers, dates ya names par lagao — poore sentences bold mat karo.`;