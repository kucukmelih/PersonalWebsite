import type { CSSProperties } from 'react';
import type { Content } from '@content/types';

type Data = Content['aboutPage']['timeline'];

const months = (value: string) => {
  const [y = 0, m = 1] = value.split('-').map(Number);
  return y * 12 + (m - 1);
};

/** Zaman çizelgesi: her dönem, süresi kadar uzun bir ışık. */
export function Timeline({ data }: { data: Data }) {
  const start = months(data.items.reduce((min, i) => (i.from < min ? i.from : min), '9999-12'));
  const now = new Date();
  const end = now.getFullYear() * 12 + now.getMonth() + 1;
  const at = (m: number) => ((m - start) / (end - start)) * 100;
  const firstYear = Math.ceil(start / 12);
  const years = Array.from({ length: Math.floor(end / 12) - firstYear + 1 }, (_, i) => firstYear + i).filter((y) => at(y * 12) < 94);

  return (
    <div className="timeline">
      <div className="timeline-years" aria-hidden="true">
        {years.map((y) => (
          <span key={y} style={{ '--at': `${at(y * 12)}%` } as CSSProperties}>
            {y}
          </span>
        ))}
      </div>
      <ol>
        {data.items.map((item) => {
          const from = at(months(item.from));
          const to = item.to ? at(months(item.to) + 1) : 100;
          return (
            <li key={`${item.place}-${item.from}`} data-kind={item.kind}>
              <div className="timeline-text">
                <h3>{item.title}</h3>
                <p className="timeline-place">{item.place}</p>
                <p>{item.text}</p>
              </div>
              <div className="timeline-track">
                <span className="timeline-light" data-open={item.to ? undefined : ''} style={{ '--from': `${from}%`, '--size': `${to - from}%` } as CSSProperties} />
                <p className="timeline-when" style={{ '--from': `${from}%` } as CSSProperties} data-end={from > 55 ? '' : undefined}>
                  <span className="sr">{data.kinds[item.kind]}, </span>
                  {item.when}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
