'use client';

import { useId, useRef, useState, useSyncExternalStore } from 'react';
import type { Content } from '@content/types';
import { Fig } from '@/scenes/parts';
import { cx } from './cx';
import { Screen } from './Screen';
import { Ink } from './Title';

interface Props {
  page: Pick<Content['contactPage'], 'title' | 'lead' | 'composer'>;
  email: string;
  /** Başlık seviyesi sayfaya göre değişir */
  heading: 'h1' | 'h2';
  headingId?: string;
  /** Işık önceki sahneden buraya geçecekse o zincirin adı */
  chain?: string;
}

const noop = () => () => {};
const topicFromUrl = () => new URLSearchParams(location.search).get('konu');

/**
 * Mesaj atölyesi: seçimler perdede cümleye dönüşür. Hiçbir yere veri
 * göndermez; mesaj ziyaretçinin kendi e-posta uygulamasında açılır. Bu yüzden
 * <form> değil, adı olan bir gruptur.
 */
export function Composer({ page, email, heading, headingId, chain = 'mektup' }: Props) {
  const content = page.composer;
  const Preview = heading === 'h1' ? 'h2' : 'h3';
  const id = useId();
  const fromUrl = useSyncExternalStore(noop, topicFromUrl, () => null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [stageId, setStageId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const topicId = chosen ?? fromUrl;
  const topic = content.topics.find((t) => t.id === topicId);
  const stage = topic?.stages.find((s) => s.id === stageId);

  const middle = [topic?.sentence, stage?.sentence, note.trim()].filter((s): s is string => Boolean(s));
  const message = topic ? [content.greeting, ...middle, [content.closing, name.trim()].filter(Boolean).join('\n')].join('\n\n') : '';
  const mailto = topic
    ? `mailto:${email}?subject=${encodeURIComponent(topic.subject)}&body=${encodeURIComponent(message.replaceAll('\n', '\r\n'))}`
    : `mailto:${email}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setStatus(content.copied);
    } catch {
      setStatus(content.copyFailed);
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), 4000);
  };

  return (
    <div className="composer" role="group" aria-label={content.title} data-ink-scope="">
      <div className="thread">
        <header className="c-head" data-act="">
          {/* Dar ekranda mektup aşağıda kalır; başlığın ışığı bu perdeden gelir */}
          <Screen chain={chain} at={[0.92, 0.4]} className="c-light" lamp={[0.46, 0.6]} reach={1.05} floor={0.7} rays={0.32}>
            <Fig name="ucak" className="c-ucak" z={0.04} rot={-4} sway={2.4} />
            <Fig name="balon" className="c-balon" z={0.22} rot={-9} />
          </Screen>
          <Ink as={heading} id={headingId} className="c-title">
            {page.title}
          </Ink>
          <Ink as="p" className="c-lead">
            {page.lead}
          </Ink>
        </header>

        <fieldset className="step" data-done={topic ? '' : undefined}>
          <legend>{content.topicLegend}</legend>
          <div className="cells">
            {content.topics.map((t) => (
              <label key={t.id} className="cell">
                <input
                  type="radio"
                  name={`${id}-konu`}
                  value={t.id}
                  checked={topicId === t.id}
                  onChange={() => {
                    setChosen(t.id);
                    setStageId(null);
                  }}
                />
                <span>{t.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="step" data-done={stage ? '' : undefined} hidden={!topic}>
          <legend>{topic?.stageLegend}</legend>
          <div className="cells">
            {topic?.stages.map((s) => (
              <label key={`${topic.id}-${s.id}`} className="cell">
                <input type="radio" name={`${id}-durum`} value={s.id} checked={stageId === s.id} onChange={() => setStageId(s.id)} />
                <span>{s.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="step step-fields" data-done={note.trim() || name.trim() ? '' : undefined} hidden={!topic}>
          <label className="field">
            <span>{content.noteLabel}</span>
            <textarea rows={2} value={note} maxLength={600} placeholder={content.notePlaceholder} onChange={(e) => setNote(e.target.value)} />
          </label>
          <label className="field">
            <span>{content.nameLabel}</span>
            <input type="text" value={name} maxLength={80} autoComplete="name" onChange={(e) => setName(e.target.value)} />
          </label>
        </div>
      </div>

      <div className="letter" data-act="">
        <Screen chain={chain} at={[0.92, 0.42]} className="letter-screen" lamp={[0.44, 0.46]} reach={0.95} power={1.12} floor={0.7} rays={0.32}>
          <Fig name="balon" className="m-balon" z={0.3} rot={-7} />
          <Fig name="imlec" className="m-imlec" z={0.1} sway={2.4} />
        </Screen>
        <div className="letter-paper">
          <Preview className="sr">{content.previewLabel}</Preview>
          <noscript>
            <p className="letter-noscript">{content.noScript}</p>
          </noscript>
          <div aria-live="polite" className={cx('letter-text', !topic && 'is-empty')}>
            {topic ? (
              <>
                <Ink as="p">{content.greeting}</Ink>
                {middle.map((line, i) => (
                  <Ink as="p" key={i === 2 || (i === 1 && !stage) ? 'not' : line}>
                    {line}
                  </Ink>
                ))}
                <Ink as="p">
                  {content.closing}
                  {name.trim() ? (
                    <>
                      <br />
                      {name.trim()}
                    </>
                  ) : null}
                </Ink>
              </>
            ) : (
              <Ink as="p">{content.empty}</Ink>
            )}
          </div>
        </div>
        <div className="letter-actions">
          <a className="btn btn-lit" href={mailto}>
            {content.send}
          </a>
          <button type="button" className="btn" onClick={copy} hidden={!topic}>
            {content.copy}
          </button>
          <p role="status" className="letter-status">
            {status}
          </p>
        </div>
        <p className="note">{content.honesty}</p>
      </div>
    </div>
  );
}
