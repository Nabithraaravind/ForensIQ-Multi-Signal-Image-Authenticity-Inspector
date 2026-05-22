import { useCallback, useState } from 'react';

const KEY = 'forensiq:history';
const MAX_ENTRIES = 50;

/** Strip heavy base64 heatmaps before localStorage — prevents QuotaExceeded crash. */
export function stripForHistory(result) {
  if (!result) return null;
  return {
    sha256: result.sha256,
    phash: result.phash,
    dhash: result.dhash,
    evidence_id: result.evidence_id,
    filename: result.filename,
    timestamp: result.timestamp,
    overall_verdict: result.overall_verdict,
    overall_status: result.overall_status,
    overall_score: result.overall_score,
    thumbnail: result.thumbnail,
    explanation: result.explanation,
    all_findings: result.all_findings,
    modules: Object.fromEntries(
      Object.entries(result.modules || {}).map(([k, v]) => [
        k,
        {
          score: v?.score ?? 0,
          status: v?.status ?? 'UNCERTAIN',
          findings: v?.findings ?? [],
        },
      ])
    ),
    savedAt: new Date().toISOString(),
  };
}

function loadEntries() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const sanitized = parsed.map((e) => stripForHistory(e) || e).filter(Boolean).slice(0, MAX_ENTRIES);
    persist(sanitized);
    return sanitized;
  } catch {
    localStorage.removeItem(KEY);
    return [];
  }
}

function persist(entries) {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries));
    return entries;
  } catch {
    const trimmed = entries.slice(0, 20).map((e) => stripForHistory(e) || e);
    try {
      localStorage.setItem(KEY, JSON.stringify(trimmed));
    } catch {
      localStorage.removeItem(KEY);
      return [];
    }
    return trimmed;
  }
}

export function useHistory() {
  const [entries, setEntries] = useState(loadEntries);

  const add = useCallback((result) => {
    const entry = stripForHistory(result);
    if (!entry) return;
    setEntries((prev) => {
      const filtered = prev.filter((e) => e.sha256 !== entry.sha256);
      return persist([entry, ...filtered].slice(0, MAX_ENTRIES));
    });
  }, []);

  const remove = useCallback((sha256) => {
    setEntries((prev) => persist(prev.filter((e) => e.sha256 !== sha256)));
  }, []);

  const clear = useCallback(() => {
    localStorage.removeItem(KEY);
    setEntries([]);
  }, []);

  const stats = {
    total: entries.length,
    suspicious: entries.filter((e) => e.overall_score > 65).length,
    uncertain: entries.filter((e) => e.overall_score >= 35 && e.overall_score <= 65).length,
    authentic: entries.filter((e) => e.overall_score < 35).length,
  };

  const latest = entries[0] || null;

  return { entries, add, remove, clear, stats, latest };
}
