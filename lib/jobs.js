// "Question | type | a, b" per line, edited from the dashboard
export const questions = (s) => String(s || '').split('\n').map((l) => {
  const [label, type = 'text', opts = ''] = l.split('|').map((x) => x.trim());
  return { label, type, opts: opts.split(',').map((x) => x.trim()).filter(Boolean) };
}).filter((q) => q.label);
