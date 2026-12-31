import { useEffect, useState } from 'react';
import { isLine, type Line } from '../shared/contracts.js';
import { LineSearch } from './LineSearch.js';
import { Results } from './Results.js';
import { clearLine, restoreLine, saveLine } from './persistence.js';
import { useLocationAccess } from './location.js';
import { SetupScene } from './scenes/SetupScene.js';
import { TransitIcon } from './TransitIcon.js';
import { announcement } from './announcement-config.js';
import { UpdateAnnouncement } from './UpdateAnnouncement.js';

type Theme = 'cobalto' | 'jardim' | 'ameixa';
type Size = 'padrao' | 'grande' | 'extra';
type Step = 'welcome' | 'appearance' | 'favorites' | 'finish' | 'done';
interface Profile {
  name: string;
  theme: Theme;
  size: Size;
  favorites: Line[];
  step: Step;
}
const key = 'spbus:profile';

function PrivacyLink() {
  return (
    <a className="privacy-link" href="/privacidade.html">
      Política de privacidade
    </a>
  );
}
function loadProfile(): Profile {
  const defaults: Profile = {
    name: '',
    theme: 'cobalto',
    size: 'padrao',
    favorites: [],
    step: 'welcome',
  };
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (!value || typeof value !== 'object') return defaults;
    return {
      name: typeof value.name === 'string' ? value.name : '',
      theme: ['cobalto', 'jardim', 'ameixa'].includes(value.theme) ? value.theme : 'cobalto',
      size: ['padrao', 'grande', 'extra'].includes(value.size) ? value.size : 'padrao',
      favorites: Array.isArray(value.favorites) ? value.favorites.filter(isLine) : [],
      step: ['welcome', 'appearance', 'favorites', 'finish', 'done'].includes(value.step)
        ? value.step
        : 'welcome',
    };
  } catch {
    return defaults;
  }
}
function hasSeenScene(scene: string) {
  try {
    return localStorage.getItem(`spbus:scene:${scene}`) === 'seen';
  } catch {
    return false;
  }
}
function markScene(scene: string) {
  try {
    localStorage.setItem(`spbus:scene:${scene}`, 'seen');
  } catch {
    /* Storage is optional. */
  }
}
export default function App() {
  const [profile, setProfile] = useState(loadProfile);
  const [line, setLine] = useState<Line | null>(null);
  const [search, setSearch] = useState(false);
  const [adding, setAdding] = useState(false);
  const [settings, setSettings] = useState(false);
  const [suggestion] = useState(restoreLine);
  const [welcomePlay] = useState(() => !hasSeenScene('welcome'));
  const [finishPlay] = useState(() => !hasSeenScene('finish'));
  const locationAccess = useLocationAccess(line !== null);
  useEffect(() => {
    if (profile.step === 'welcome' || profile.step === 'finish') markScene(profile.step);
    if (profile.step !== 'finish') return;
    const timer = window.setTimeout(() => {
      setProfile((current) => (current.step === 'finish' ? { ...current, step: 'done' } : current));
    }, 900);
    return () => window.clearTimeout(timer);
  }, [profile.step]);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(profile));
    } catch {
      /* Continue for this session. */
    }
    document.documentElement.dataset.theme = profile.theme;
    document.documentElement.dataset.size = profile.size;
  }, [profile]);
  function update(changes: Partial<Profile>) {
    setProfile((current) => ({ ...current, ...changes }));
  }
  function add(selected: Line) {
    setProfile((current) => ({
      ...current,
      favorites: current.favorites.some(
        (item) => item.id === selected.id && item.direction === selected.direction,
      )
        ? current.favorites
        : [...current.favorites, selected],
    }));
    setSearch(false);
    setAdding(false);
  }
  function choose(selected: Line) {
    saveLine(selected);
    setLine(selected);
    setSearch(false);
  }
  if (line)
    return (
      <Results
        key={line.id}
        line={line}
        onBack={() => setLine(null)}
        onRemoved={() => {
          clearLine();
          setLine(null);
        }}
        locationAccess={locationAccess}
      />
    );
  if (search)
    return (
      <>
        <button
          className="search-return"
          onClick={() => {
            setSearch(false);
            setAdding(false);
          }}
        >
          Voltar
        </button>
        <LineSearch onSelect={profile.step === 'favorites' || adding ? add : choose} />
      </>
    );
  const progress = (step: number) => (
    <div
      className="setup-progress"
      role="progressbar"
      aria-label="Progresso da configuração"
      aria-valuemin={1}
      aria-valuemax={3}
      aria-valuenow={step}
    >
      <span className={step >= 1 ? 'active' : ''} />
      <span className={step >= 2 ? 'active' : ''} />
      <span className={step >= 3 ? 'active' : ''} />
    </div>
  );
  if (profile.step === 'welcome')
    return (
      <main className="setup setup-welcome">
        <div className="app-brand">
          <span className="brand-icon">
            <TransitIcon name="bus" />
          </span>
          <span>
            SP<span>Bus</span>
          </span>
        </div>
        {progress(1)}
        <h1>Boas-vindas ao SP Bus</h1>
        <SetupScene scene="welcome" play={welcomePlay} />
        <label htmlFor="tester-name">Como podemos chamar você?</label>
        <input
          id="tester-name"
          value={profile.name}
          maxLength={60}
          onChange={(event) => update({ name: event.target.value })}
        />
        <button className="primary" onClick={() => update({ step: 'appearance' })}>
          Continuar
        </button>
        <PrivacyLink />
      </main>
    );
  if (profile.step === 'appearance' || settings)
    return (
      <main className="setup">
        {!settings && progress(2)}
        <h1>Aparência</h1>
        <fieldset>
          <legend>Escolha um tema</legend>
          {(['cobalto', 'jardim', 'ameixa'] as const).map((theme) => (
            <label key={theme}>
              <input
                type="radio"
                name="theme"
                checked={profile.theme === theme}
                onChange={() => update({ theme })}
              />{' '}
              {theme.charAt(0).toUpperCase() + theme.slice(1)}
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Tamanho da fonte</legend>
          {(['padrao', 'grande', 'extra'] as const).map((size, index) => (
            <label key={size}>
              <input
                type="radio"
                name="size"
                checked={profile.size === size}
                onChange={() => update({ size })}
              />{' '}
              {['Padrão', 'Grande', 'Extra grande'][index]}
            </label>
          ))}
        </fieldset>
        <p>175T-10 · Metrô Santana</p>
        <button
          className="primary"
          onClick={() => (settings ? setSettings(false) : update({ step: 'favorites' }))}
        >
          Continuar
        </button>
        <PrivacyLink />
      </main>
    );
  if (profile.step === 'finish')
    return (
      <main className="setup">
        <SetupScene scene="finish" play={finishPlay} />
        <button className="primary" onClick={() => update({ step: 'done' })}>
          Ir para minhas linhas
        </button>
      </main>
    );
  const setup = profile.step === 'favorites';
  return (
    <main className="setup">
      {!setup && <UpdateAnnouncement value={announcement} />}
      <div className="home-top">
        <div className="app-brand">
          <span className="brand-icon">
            <TransitIcon name="bus" />
          </span>
          <span>
            SP<span>Bus</span>
          </span>
        </div>
        {!setup && (
          <button className="settings-link" onClick={() => setSettings(true)}>
            Aparência
          </button>
        )}
      </div>
      {setup && progress(3)}
      {profile.name && <p className="home-greeting">Olá, {profile.name}</p>}
      <h1>{setup ? 'Escolha suas linhas favoritas' : 'Minhas linhas'}</h1>
      {setup &&
        suggestion &&
        !profile.favorites.some(
          (item) => item.id === suggestion.id && item.direction === suggestion.direction,
        ) && (
          <button onClick={() => add(suggestion)}>
            Adicionar última linha {suggestion.code} · {suggestion.destination}
          </button>
        )}
      {profile.favorites.length === 0 && (
        <p>Adicione as linhas que você usa com mais frequência.</p>
      )}
      {profile.favorites.map((favorite) => (
        <div className="favorite" key={`${favorite.id}-${favorite.direction}`}>
          <button className="favorite-line" disabled={setup} onClick={() => choose(favorite)}>
            <span className="favorite-icon">
              <TransitIcon name="bus" />
            </span>
            <span className="favorite-copy">
              <strong>{favorite.code}</strong>
              <span>Sentido {favorite.destination}</span>
            </span>
            {!setup && (
              <span className="favorite-arrow" aria-hidden="true">
                ›
              </span>
            )}
          </button>
          <button
            onClick={() =>
              update({
                favorites: profile.favorites.filter(
                  (item) => item.id !== favorite.id || item.direction !== favorite.direction,
                ),
              })
            }
            aria-label={`Remover ${favorite.code}, sentido ${favorite.destination}`}
          >
            Remover
          </button>
        </div>
      ))}
      <button className="search-action" onClick={() => setSearch(true)}>
        <TransitIcon name="search" /> {setup ? 'Adicionar linha' : 'Pesquisar outra linha'}
      </button>
      {!setup && (
        <button
          onClick={() => {
            setAdding(true);
            setSearch(true);
          }}
        >
          Adicionar favorita
        </button>
      )}
      {setup ? (
        <button className="primary" onClick={() => update({ step: 'finish' })}>
          Finalizar configuração
        </button>
      ) : null}
      <PrivacyLink />
    </main>
  );
}
