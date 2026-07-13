const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

async function handle(res) {
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch {
      /* ignore */
    }
    throw new Error(detail);
  }
  return res.json();
}

export async function getHealth() {
  const res = await fetch(`${API_BASE}/api/health`);
  return handle(res);
}

export async function getModelInfo() {
  const res = await fetch(`${API_BASE}/api/model-info`);
  return handle(res);
}

export async function scanImage(file) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE}/api/scan`, {
    method: "POST",
    body: formData,
  });
  return handle(res);
}
