import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { SetupScene } from './SetupScene.js';
import './preview.css';

function Preview() {
  const [theme, setTheme] = useState('Cobalto');
  const [play, setPlay] = useState(true);
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  return (
    <main data-theme={theme}>
      <section>
        <label>
          Tema{' '}
          <select value={theme} onChange={(event) => setTheme(event.target.value)}>
            {['Cobalto', 'Jardim', 'Ameixa'].map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={play}
            onChange={(event) => setPlay(event.target.checked)}
          />{' '}
          Reproduzir movimento
        </label>
        <article>
          <h1>{['Boas-vindas ao SP Bus', 'Finalização', 'Minhas linhas'][step]}</h1>
          {step < 2 && (
            <SetupScene
              key={step + '-' + run}
              scene={step === 0 ? 'welcome' : 'finish'}
              play={play}
            />
          )}
          {step === 0 && (
            <label>
              Nome ou apelido <input autoComplete="off" />
            </label>
          )}
          <button onClick={() => setStep((step + 1) % 3)}>
            {['Continuar', 'Abrir Minhas linhas', 'Reiniciar prévia'][step]}
          </button>
        </article>
        {step < 2 && <button onClick={() => setRun(run + 1)}>Rever cena</button>}
      </section>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<Preview />);
