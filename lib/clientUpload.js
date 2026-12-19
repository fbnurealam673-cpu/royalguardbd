// shrink big photos in the browser (max 1600px, webp) so they fit Vercel's 4.5 MB upload limit
async function shrink(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    if (bmp.close) bmp.close();
    const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.85));
    if (blob && blob.size < file.size) return new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' });
  } catch {}
  return file;
}

export async function uploadFile(file) {
  file = await shrink(file);
  if (file.size > 4 * 1024 * 1024) throw new Error('ফাইল ৪ MB এর বেশি। ছোট ফাইল দিন (ভিডিও হলে YouTube/হোস্টেড mp4 লিংক পেস্ট করুন)।');
  const fd = new FormData();
  fd.append('file', file);
  let r;
  try { r = await fetch('/api/admin/upload', { method: 'POST', body: fd }); } catch { throw new Error('নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন'); }
  const text = await r.text();
  let d = {};
  try { d = JSON.parse(text); } catch {}
  if (!r.ok) throw new Error(d.error || (r.status === 413 ? 'ফাইল অনেক বড়' : r.status === 401 ? 'আবার লগইন করুন' : 'Upload failed (' + r.status + ')'));
  return d.url;
}

// Big videos go up in 3 MB pieces (Vercel allows ~4.5 MB per request). onProgress gets 0..100.
export async function uploadVideo(file, onProgress = () => {}) {
  const j = async (r) => { const t = await r.text(); let d = {}; try { d = JSON.parse(t); } catch {} if (!r.ok) throw new Error(d.error || (r.status === 401 ? 'আবার লগইন করুন' : 'Upload failed (' + r.status + ')')); return d; };
  const start = await j(await fetch('/api/admin/upload-video?step=start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: file.name, size: file.size, type: file.type }) }));
  const { id, chunk, parts } = start;
  try {
    for (let n = 0; n < parts; n++) {
      const body = file.slice(n * chunk, Math.min(file.size, (n + 1) * chunk));
      let ok = false, last;
      for (let tryNo = 0; tryNo < 3 && !ok; tryNo++) { // retry a piece on a network hiccup
        try { await j(await fetch(`/api/admin/upload-video?id=${id}&part=${n}`, { method: 'PUT', headers: { 'Content-Type': 'application/octet-stream' }, body })); ok = true; }
        catch (e) { last = e; if (/সঠিক|লগইন/.test(e.message)) break; await new Promise((r) => setTimeout(r, 1500)); }
      }
      if (!ok) throw last || new Error('নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন');
      onProgress(Math.round(((n + 1) / parts) * 100));
    }
    const done = await j(await fetch('/api/admin/upload-video?step=finish', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, parts, size: file.size }) }));
    return done.url;
  } catch (e) {
    fetch('/api/admin/upload-video?id=' + id, { method: 'DELETE' }).catch(() => {});
    throw e;
  }
}
