import { useState } from 'react';
import type { Line } from '../shared/contracts.js';
import { LineSearch } from './LineSearch.js';
import { Results } from './Results.js';
import { clearLine, restoreLine, saveLine } from './persistence.js';
import { useLocationAccess } from './location.js';

export default function App() {
  const [line, setLine] = useState<Line | null>(restoreLine);
  const locationAccess = useLocationAccess(line !== null);
  function choose(selected: Line) {
    saveLine(selected);
    setLine(selected);
  }
  function removed() {
    clearLine();
    setLine(null);
  }
  return line ? (
    <Results
      key={line.id}
      line={line}
      onBack={() => setLine(null)}
      onRemoved={removed}
      locationAccess={locationAccess}
    />
  ) : (
    <LineSearch onSelect={choose} />
  );
}
