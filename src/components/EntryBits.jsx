import { useState } from 'react';

export function Stack({ items }) {
  return (
    <p className="detail-line">
      <span className="field-label">stack</span>
      <span>{items.join(' · ')}</span>
    </p>
  );
}

export function BulletList({ items, more, label = 'more' }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="bullet-block">
      <ul className="bullets">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      {more?.length ? (
        <>
          <button
            type="button"
            className="bullet-more"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            [{open ? '- less' : `+ ${label}`}]
          </button>
          {open ? (
            <ul className="bullets bullets-more">
              {more.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

export function Bullets({ items }) {
  return <BulletList items={items} />;
}
