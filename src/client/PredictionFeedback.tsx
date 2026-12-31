import { useEffect, useState } from 'react';
import type {
  PredictionFeedbackContext,
  PredictionFeedbackReason,
  PredictionFeedbackSubmission,
} from '../shared/contracts.js';
import { submitPredictionFeedback } from './api.js';

const PROMPTED_KEY = 'spbus:prediction-feedback:prompted';
let promptedInMemory = false;

function wasPrompted() {
  if (promptedInMemory) return true;
  try {
    return sessionStorage.getItem(PROMPTED_KEY) === 'yes';
  } catch {
    return false;
  }
}

function markPrompted() {
  promptedInMemory = true;
  try {
    sessionStorage.setItem(PROMPTED_KEY, 'yes');
  } catch {
    // This session still avoids repeating while the current module is loaded.
  }
}

function createId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function PredictionFeedback({
  context,
  now,
}: {
  context: PredictionFeedbackContext;
  now: number;
}) {
  const [allowed] = useState(() => !wasPrompted());
  const [outcome, setOutcome] = useState<'yes' | 'no' | null>(null);
  const [reason, setReason] = useState<PredictionFeedbackReason | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const [id] = useState(createId);
  const eligible = now >= Date.parse(context.predictedAt);

  useEffect(() => {
    if (allowed && eligible) markPrompted();
  }, [allowed, eligible]);

  async function submit(answer: 'yes' | 'no', selectedReason?: PredictionFeedbackReason) {
    if (sending) return;
    setOutcome(answer);
    setReason(selectedReason ?? null);
    setSending(true);
    setFailed(false);
    const submission: PredictionFeedbackSubmission = {
      id,
      outcome: answer,
      ...(selectedReason ? { reason: selectedReason } : {}),
      context,
    };
    try {
      await submitPredictionFeedback(submission);
      setSent(true);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  }

  if (!allowed || !eligible) return null;
  if (sent)
    return (
      <p className="prediction-feedback-success" role="status">
        Obrigado pelo retorno.
      </p>
    );
  return (
    <section
      className="prediction-feedback"
      aria-labelledby="prediction-feedback-title"
      aria-live="polite"
      aria-atomic="true"
    >
      <p id="prediction-feedback-title">O ônibus chegou no tempo previsto?</p>
      {outcome === null ? (
        <div className="prediction-feedback-actions">
          <button type="button" onClick={() => void submit('yes')} disabled={sending}>
            Sim
          </button>
          <button type="button" onClick={() => setOutcome('no')} disabled={sending}>
            Não
          </button>
        </div>
      ) : outcome === 'no' && reason === null ? (
        <div className="prediction-feedback-actions">
          <button type="button" onClick={() => void submit('no', 'early')} disabled={sending}>
            Chegou antes
          </button>
          <button type="button" onClick={() => void submit('no', 'late')} disabled={sending}>
            Chegou atrasado
          </button>
          <button type="button" onClick={() => void submit('no', 'not_arrived')} disabled={sending}>
            Não apareceu
          </button>
        </div>
      ) : (
        <p role="status">Enviando resposta…</p>
      )}
      {failed && (
        <p className="feedback-error" role="alert">
          Não foi possível enviar agora. Tente novamente.
          <button
            type="button"
            onClick={() => void submit(outcome ?? 'yes', reason ?? undefined)}
            disabled={sending}
          >
            Tentar novamente
          </button>
        </p>
      )}
    </section>
  );
}
