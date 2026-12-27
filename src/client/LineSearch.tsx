import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { normalizeQuery, validQuery, type Line } from '../shared/contracts.js';
import { searchLines } from './api.js';
import { TransitIcon } from './TransitIcon.js';

interface Props {
  onSelect: (line: Line) => void;
}
type SearchState = 'idle' | 'loading' | 'success' | 'error';

export function LineSearch({ onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [status, setStatus] = useState<SearchState>('idle');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [composing, setComposing] = useState(false);
  const [immediate, setImmediate] = useState(0);
  const [scheduled, setScheduled] = useState(0);
  const lastImmediate = useRef(0);
  const pending = useRef<AbortController | null>(null);
  const listId = useId();
  const labelId = useId();
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  const current = normalizeQuery(query);
  const listRef = useRef<HTMLUListElement>(null);
  const expanded = open && status === 'success' && lines.length > 0;
  useEffect(() => {
    if (!expanded) return;
    const viewport = window.visualViewport;
    let frame = 0;
    const update = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const list = listRef.current;
        if (!list) return;
        list.style.setProperty(
          '--suggestion-height',
          `${Math.max(48, Math.floor((viewport?.height ?? window.innerHeight) * 0.45))}px`,
        );
        list.scrollIntoView?.({ block: 'start', behavior: 'instant' });
      });
    };
    update();
    viewport?.addEventListener('resize', update);
    window.addEventListener('resize', update);
    return () => {
      window.cancelAnimationFrame(frame);
      viewport?.removeEventListener('resize', update);
      window.removeEventListener('resize', update);
    };
  }, [expanded]);

  useEffect(() => {
    if (composing || !validQuery(current)) return;
    const controller = new AbortController();
    pending.current = controller;
    const direct = immediate !== lastImmediate.current;
    lastImmediate.current = immediate;
    const timer = window.setTimeout(
      () => {
        setStatus('loading');
        searchLines(current, controller.signal).then(
          (response) => {
            if (controller.signal.aborted) return;
            setLines(response.lines);
            setStatus('success');
          },
          () => {
            if (controller.signal.aborted) return;
            setLines([]);
            setStatus('error');
          },
        );
      },
      direct ? 0 : 350,
    );
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [current, composing, immediate, scheduled]);

  useEffect(() => {
    if (open && active >= 0) {
      document.getElementById(`${listId}-${active}`)?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [active, listId, open]);

  function edit(value: string) {
    pending.current?.abort();
    setQuery(value);
    setActive(-1);
    setLines([]);
    setStatus('idle');
    setOpen(true);
    setScheduled((count) => count + 1);
  }

  function select(line: Line) {
    pending.current?.abort();
    setOpen(false);
    onSelect(line);
  }
  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!validQuery(current) || composing) return;
    if (open && active >= 0 && lines[active]) {
      select(lines[active]);
      return;
    }
    pending.current?.abort();
    setActive(-1);
    setOpen(true);
    setImmediate((count) => count + 1);
  }
  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || composing) return;
    switch (event.key) {
      case 'ArrowDown':
        if (!lines.length) return;
        event.preventDefault();
        setOpen(true);
        setActive((index) => Math.min(index + 1, lines.length - 1));
        break;
      case 'ArrowUp':
        if (!lines.length) return;
        event.preventDefault();
        setOpen(true);
        setActive((index) => (index < 0 ? lines.length - 1 : Math.max(index - 1, 0)));
        break;
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        setActive(-1);
        break;
      case 'Tab':
        setOpen(false);
        setActive(-1);
        break;
      case 'Enter':
        event.preventDefault();
        submit();
        break;
    }
  }
  return (
    <main className="search-page">
      <h1 ref={heading} tabIndex={-1}>
        Qual ônibus você procura?
      </h1>
      <form onSubmit={submit} className="search-form">
        <label htmlFor={labelId}>Número da linha</label>
        <div className="search-controls">
          <input
            id={labelId}
            ref={input}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={expanded}
            aria-controls={listId}
            aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
            aria-describedby="search-help"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            inputMode="text"
            enterKeyHint="search"
            maxLength={32}
            placeholder="Ex.: 175T-10"
            value={query}
            onChange={(event) => edit(event.target.value)}
            onFocus={() => setOpen(true)}
            onKeyDown={navigate}
            onCompositionStart={() => setComposing(true)}
            onCompositionEnd={() => setComposing(false)}
            onBlur={(event) => {
              if (!event.currentTarget.parentElement?.contains(event.relatedTarget)) {
                setOpen(false);
                setActive(-1);
              }
            }}
          />
          <p id="search-help" className="secondary">
            Digite pelo menos dois caracteres do código.
          </p>
          <div
            role="status"
            aria-live="polite"
            className={'search-status' + (status === 'error' ? ' feedback-error' : '')}
          >
            {status === 'loading' && 'Buscando linhas…'}
            {status === 'success' && lines.length === 0 && 'Nenhuma linha encontrada.'}
            {status === 'success' && lines.length > 0 && (
              <span className="sr-only">{lines.length} opções encontradas.</span>
            )}
            {status === 'error' && 'Não foi possível buscar linhas.'}
            {current.length >= 2 && !validQuery(current) && 'Use letras, números ou hífen.'}
          </div>
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label="Linhas e destinos"
            className="suggestions"
            hidden={!expanded}
          >
            {lines.map((line, index) => (
              <li
                key={line.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={active === index}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => select(line)}
                className="suggestion"
              >
                <span className="suggestion-content">
                  <span className="suggestion-icon">
                    <TransitIcon name="bus" />
                  </span>
                  <span>
                    <strong>{line.code}</strong>
                    <span className="destination">
                      Sentido {line.destination}
                      {line.circular ? ' · Circular' : ''}
                    </span>
                  </span>
                </span>
                <span aria-hidden="true" className="chevron">
                  ›
                </span>
              </li>
            ))}
          </ul>
        </div>
        <button type="submit" className="primary" disabled={!validQuery(current)}>
          {status === 'error' ? 'Tentar novamente' : 'Pesquisar'}
        </button>
      </form>
    </main>
  );
}
