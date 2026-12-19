import SafeImg from '@/components/SafeImg';

const ROW = { left: 'justify-start text-left items-start', center: 'justify-center text-center items-center', right: 'justify-end text-right items-end' };
const SHADE = {
  light: () => 'bg-black/20',
  dark: (pos) => (pos === 'center' ? 'bg-black/45' : pos === 'right' ? 'bg-gradient-to-l from-black/70 via-black/35 to-transparent' : 'bg-gradient-to-r from-black/70 via-black/35 to-transparent'),
};

// One hero slide: image (+ optional mobile image), optional shade, optional text + button.
// Used by the home slider and by the admin live preview.
export default function HeroSlide({ b, siteName = '', eager = false, preview = false }) {
  const pos = ROW[b.textPos] ? b.textPos : 'left';
  const dark = b.textColor === 'dark';
  const shade = SHADE[b.overlay]?.(pos);
  const hasText = b.showText && (b.title || b.subtitle || (b.buttonText && b.link));
  const alt = b.imageAlt || b.title || siteName;
  const img = <SafeImg src={b.image} alt={alt} loading={eager ? 'eager' : 'lazy'} className="h-full w-full object-cover" />;
  return (
    <div className="relative h-full w-full">
      {b.mobileImage ? (
        <picture>
          <source media="(max-width: 639px)" srcSet={b.mobileImage} />
          {img}
        </picture>
      ) : img}
      {shade && <div className={`pointer-events-none absolute inset-0 ${shade}`} />}
      {hasText && (
        <div className={`absolute inset-0 flex flex-col justify-center px-4 sm:px-10 lg:px-16 ${ROW[pos]}`}>
          <div className={`max-w-[75%] sm:max-w-[55%] ${dark ? 'text-slate-900' : 'text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.45)]'}`}>
            {b.title && <h2 className="text-lg font-bold leading-tight sm:text-3xl lg:text-5xl">{b.title}</h2>}
            {b.subtitle && <p className="mt-1 line-clamp-2 text-xs sm:mt-2 sm:text-base lg:text-xl">{b.subtitle}</p>}
            {b.buttonText && (b.link || preview) && (
              <span className="mt-2 inline-block rounded-full bg-primary px-3.5 py-1.5 text-xs font-medium text-white shadow sm:mt-4 sm:px-6 sm:py-2.5 sm:text-sm [text-shadow:none]">{b.buttonText}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
