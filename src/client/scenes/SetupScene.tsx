import logo from '../../../docs/design/assets/hidekimsk-preto.svg';
import '@fontsource/roboto-mono/latin-400.css';
import './scenes.css';

type SceneProps = { scene: 'welcome' | 'finish'; play: boolean };

export function SetupScene({ scene, play }: SceneProps) {
  return (
    <div className="setup-scene" data-play={play}>
      {scene === 'welcome' ? (
        <>
          <svg viewBox="0 0 220 66" className="arrival" aria-hidden="true" focusable="false">
            <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M8 58h204" opacity=".4" />
              <path d="M188 56V21" />
              <rect x="181" y="8" width="14" height="14" rx="3" fill="currentColor" />
            </g>
            <g className="arrival-bus" fill="currentColor">
              <rect x="76" y="21" width="89" height="30" rx="7" />
              <path
                d="M84 27h13v10H84zm18 0h13v10h-13zm18 0h13v10h-13zm19 0h18v18h-18z"
                fill="var(--scene-bg, #f5f7fc)"
              />
              <circle cx="93" cy="50" r="7" />
              <circle cx="148" cy="50" r="7" />
            </g>
          </svg>
          <p className="scene-message">Obrigado por testar o SP Bus em primeira mão.</p>
        </>
      ) : (
        <>
          <p>Finalizando a configuração…</p>
          <img className="scene-logo" src={logo} width="240" height="60" alt="hidekimsk" />
        </>
      )}
    </div>
  );
}
