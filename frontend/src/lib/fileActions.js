export async function copyToClipboard(text) {
  const value = String(text ?? '');
  if (!value) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // fall through to textarea fallback
  }
  try {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function downloadTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function saveCodeFile({ filename, content, extension, description }) {
  if (typeof window !== 'undefined' && window.showSaveFilePicker) {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: extension
          ? [
              {
                description: description || 'Source file',
                accept: { 'text/plain': [extension] },
              },
            ]
          : undefined,
      });
      const writable = await handle.createWritable();
      await writable.write(content);
      await writable.close();
      return { ok: true, method: 'picker', filename: handle.name || filename };
    } catch (error) {
      if (error?.name === 'AbortError') {
        return { ok: false, cancelled: true };
      }
      // Fall back to direct download if File System Access API fails
    }
  }

  downloadTextFile(filename, content);
  return { ok: true, method: 'download', filename };
}

export async function openCodeFile(accept = '.c,.cpp,.py,.java,.js,.sql,.m,.txt') {
  if (typeof window !== 'undefined' && window.showOpenFilePicker) {
    try {
      const extensions = accept
        .split(',')
        .map((ext) => ext.trim())
        .filter((ext) => ext.startsWith('.'));
      const [handle] = await window.showOpenFilePicker({
        multiple: false,
        types: [
          {
            description: 'Source code files',
            accept: { 'text/plain': extensions },
          },
        ],
      });
      const file = await handle.getFile();
      return { ok: true, name: file.name, content: await file.text() };
    } catch (error) {
      if (error?.name === 'AbortError') {
        return { ok: false, cancelled: true };
      }
      // Fall through to <input type="file">
    }
  }

  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.style.display = 'none';
    document.body.appendChild(input);

    const cleanup = () => {
      if (input.parentNode) document.body.removeChild(input);
    };

    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) {
        cleanup();
        resolve({ ok: false, cancelled: true });
        return;
      }
      try {
        const content = await file.text();
        cleanup();
        resolve({ ok: true, name: file.name, content });
      } catch (error) {
        cleanup();
        resolve({ ok: false, error: error?.message || 'Failed to read file' });
      }
    });

    input.addEventListener('cancel', () => {
      cleanup();
      resolve({ ok: false, cancelled: true });
    });

    input.click();
  });
}
