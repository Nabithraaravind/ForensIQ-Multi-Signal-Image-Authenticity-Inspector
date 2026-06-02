import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

const TOKEN_KEY = 'forensiq:token';
const USER_KEY = 'forensiq:user';

const savedToken = localStorage.getItem(TOKEN_KEY);
if (savedToken) {
  api.defaults.headers.common.Authorization = `Bearer ${savedToken}`;
}

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      delete api.defaults.headers.common.Authorization;
      const publicPaths = ['/login', '/signup', '/demo'];
      if (!publicPaths.some((p) => window.location.pathname.startsWith(p))) {
        window.location.assign('/login');
      }
    }
    return Promise.reject(err);
  }
);

export async function demoAnalyze(file) {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/demo/analyze', form);
  return data;
}

export async function analyzeImage(file) {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/analyze', form);
  return data;
}

export async function analyzeBatch(files) {
  const form = new FormData();
  files.forEach((f) => form.append('files', f));
  const { data } = await api.post('/analyze/batch', form);
  return data;
}

export async function getHealth() {
  const { data } = await api.get('/health');
  return data;
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function downloadReport(sha256) {
  const { data } = await api.get(`/report/${sha256}`, { responseType: 'blob' });
  triggerBlobDownload(data, `ForensIQ_${sha256.slice(0, 12)}.pdf`);
}

export async function downloadBatchReport(ids) {
  const { data } = await api.get(`/report/batch`, {
    params: { ids: ids.join(',') },
    responseType: 'blob',
  });
  triggerBlobDownload(data, 'ForensIQ_batch_reports.zip');
}

export async function streamChat(message, context, onChunk) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch('/api/chat', {
    method: 'POST',
    headers,
    body: JSON.stringify({ message, context }),
  });
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const payload = line.slice(6);
        if (payload === '[DONE]') return;
        try {
          const { text } = JSON.parse(payload);
          if (text) onChunk(text);
        } catch { /* skip */ }
      }
    }
  }
}

export default api;
