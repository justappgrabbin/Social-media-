import type { StudyReferenceDoc } from "../types/models";
import { HdAssetLoader } from "./hdAssetLoader";

export interface AutoMindPaper {
  id: string;
  title: string;
  url: string;
  authors: string;
  category: string;
  summary: string;
  keywords: string[];
}

export interface AutoMindTechnique {
  id: string;
  title: string;
  domain: string;
  steps: string[];
  summary: string;
  whenToUse: string;
  keywords: string[];
}

export type AutoMindHitKind = "PAPER" | "TECHNIQUE" | "USER_DOC";

export interface AutoMindSearchHit {
  kind: AutoMindHitKind;
  id: string;
  title: string;
  subtitle: string;
  snippet: string;
  score: number;
  url?: string;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2);
}

interface SearchDocEntry {
  kind: AutoMindHitKind;
  id: string;
  title: string;
  subtitle: string;
  snippet: string;
  tokens: string[];
  url?: string;
}

export const AutoMindSearchEngine = {
  papers(): AutoMindPaper[] {
    return HdAssetLoader.automindPapers().map((raw: any, i: number) => {
      const domain = String(raw.domain ?? raw.category ?? "General");
      const task = String(raw.task ?? raw.authors ?? "");
      const summary = String(raw.abstract ?? raw.summary ?? task ?? "");
      return {
        id: String(raw.id ?? `paper_${i}`),
        title: String(raw.title ?? "Research Paper"),
        url: String(raw.url ?? ""),
        authors: task ? task.slice(0, 120) : "AutoMind Corpus",
        category: domain.slice(0, 80),
        summary,
        keywords: Array.isArray(raw.keywords) ? raw.keywords.map(String) : [domain],
      };
    });
  },

  techniques(): AutoMindTechnique[] {
    return HdAssetLoader.automindTechniques().map((raw: any, i: number) => {
      const practiceStr = typeof raw.practice === "string" ? raw.practice : "";
      const steps = Array.isArray(raw.steps)
        ? raw.steps.map(String)
        : practiceStr
        ? practiceStr
            .split(/\n+/)
            .map((s: string) => s.trim())
            .filter(Boolean)
            .slice(0, 6)
        : [];
      const summary = String(raw.intro ?? raw.summary ?? practiceStr ?? "");
      const domain = String(raw.domain ?? raw.tags ?? "Reasoning");
      return {
        id: String(raw.id ?? `tech_${i}`),
        title: String(raw.title ?? "Technique"),
        domain: domain.slice(0, 90),
        steps,
        summary,
        whenToUse: String(raw.whenToUse ?? domain),
        keywords: Array.isArray(raw.keywords)
          ? raw.keywords.map(String)
          : typeof raw.tags === "string"
          ? [raw.tags]
          : [],
      };
    });
  },

  searchBm25(query: string, userDocs: StudyReferenceDoc[] = [], maxResults = 15): AutoMindSearchHit[] {
    const qTokens = tokenize(query);
    const docs: SearchDocEntry[] = [];

    for (const p of AutoMindSearchEngine.papers()) {
      const fullText = `${p.title} ${p.category} ${p.authors} ${p.summary} ${p.keywords.join(" ")}`;
      docs.push({
        kind: "PAPER",
        id: p.id,
        title: p.title,
        subtitle: `${p.category} · ${p.authors}`,
        snippet: p.summary,
        tokens: tokenize(fullText),
        url: p.url,
      });
    }

    for (const t of AutoMindSearchEngine.techniques()) {
      const fullText = `${t.title} ${t.domain} ${t.summary} ${t.whenToUse} ${t.steps.join(" ")} ${t.keywords.join(" ")}`;
      docs.push({
        kind: "TECHNIQUE",
        id: t.id,
        title: t.title,
        subtitle: `${t.domain} · ${t.whenToUse}`,
        snippet: t.summary,
        tokens: tokenize(fullText),
      });
    }

    for (const u of userDocs.filter((d) => d.enabled)) {
      const fullText = `${u.title} ${u.textContent}`;
      docs.push({
        kind: "USER_DOC",
        id: u.id,
        title: u.title,
        subtitle: `Uploaded Study Doc (${Math.round(u.byteSize / 1024)} KB)`,
        snippet: u.textContent.slice(0, 260) || "Attached study document",
        tokens: tokenize(fullText),
      });
    }

    if (qTokens.length === 0) {
      return docs.slice(0, maxResults).map((d) => ({
        kind: d.kind,
        id: d.id,
        title: d.title,
        subtitle: d.subtitle,
        snippet: d.snippet,
        score: 1.0,
        url: d.url,
      }));
    }

    const N = docs.length || 1;
    const avgDl = docs.reduce((s, d) => s + d.tokens.length, 0) / N || 1;
    const k1 = 1.5;
    const b = 0.75;

    const df = new Map<string, number>();
    for (const q of new Set(qTokens)) {
      let count = 0;
      for (const d of docs) {
        if (d.tokens.includes(q)) count++;
      }
      df.set(q, count);
    }

    const scored: AutoMindSearchHit[] = [];
    for (const d of docs) {
      const tf = new Map<string, number>();
      for (const tok of d.tokens) tf.set(tok, (tf.get(tok) ?? 0) + 1);

      let score = 0;
      for (const q of qTokens) {
        const freq = tf.get(q) ?? 0;
        if (freq === 0) continue;
        const nq = df.get(q) ?? 0;
        const idf = Math.log((N - nq + 0.5) / (nq + 0.5) + 1.0);
        const denom = freq + k1 * (1 - b + (b * d.tokens.length) / avgDl);
        score += idf * ((freq * (k1 + 1)) / denom);
      }

      if (score > 0) {
        scored.push({
          kind: d.kind,
          id: d.id,
          title: d.title,
          subtitle: d.subtitle,
          snippet: d.snippet,
          score: Math.round(score * 100) / 100,
          url: d.url,
        });
      }
    }

    return scored.sort((a, b) => b.score - a.score).slice(0, maxResults);
  },
};
