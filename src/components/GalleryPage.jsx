import { useContent } from '../content/contentContext';
import Section from './Section';

const base = import.meta.env.BASE_URL;

function resolveSrc(src) {
  if (/^https?:\/\//i.test(src)) return src;
  return encodeURI(`${base}${src.replace(/^\/+/, '')}`);
}

export default function GalleryPage() {
  const { gallery } = useContent();

  return (
    <Section id="gallery" index="04" title="off-screen" path="~/off-screen">
      {gallery.length === 0 ? (
        <p className="gallery-empty">No photos yet.</p>
      ) : (
        <ul className="gallery-grid">
          {gallery.map((item, index) => {
            const source = resolveSrc(item.src);

            return (
              <li key={item.id}>
                <a
                  className="gallery-item"
                  href={source}
                  target="_blank"
                  rel="noreferrer"
                  title={item.description || item.label}
                >
                  <span className="gallery-frame">
                    <img src={source} alt={item.alt} width="1600" height="1000" loading="lazy" />
                  </span>
                  <span className="gallery-caption">
                    <span className="gallery-caption-index">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{item.label}</span>
                    <span className="gallery-caption-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}
