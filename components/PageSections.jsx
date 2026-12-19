import SafeImg from './SafeImg';
export default function PageSections({ data }) {
  let list = [];
  try { list = JSON.parse(data || '[]'); } catch {}
  return list.map((s) => (
    <section key={s.id} style={{ background: s.bg || undefined, color: s.color || undefined }} className="py-8">
      <div className={`mx-auto max-w-7xl gap-6 px-4 ${s.layout === 'split' ? 'grid items-center md:grid-cols-2' : 'space-y-4'}`}>
        {s.image && s.layout !== 'text' && <SafeImg src={s.image} alt={s.alt || s.heading || ''} className="w-full rounded-xl object-cover" />}
        <div>
          {s.heading && <h2 className="text-2xl font-semibold">{s.heading}</h2>}
          {s.text && <p className="mt-2 whitespace-pre-line">{s.text}</p>}
          {s.button && s.link && <a href={s.link} className="btn-solid mt-4 px-5 py-2 text-sm">{s.button}</a>}
        </div>
      </div>
    </section>
  ));
}
