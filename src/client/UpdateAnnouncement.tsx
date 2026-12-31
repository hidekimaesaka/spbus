import { useEffect, useRef, useState } from 'react';
import type { Announcement } from './announcement-config.js';

function valid(value: Announcement | null): value is Announcement {
  return !!(
    value &&
    value.enabled === true &&
    /^[a-zA-Z0-9_-]{1,80}$/.test(value.id) &&
    typeof value.title === 'string' &&
    value.title.trim() &&
    value.title.length <= 120 &&
    typeof value.message === 'string' &&
    value.message.trim() &&
    value.message.length <= 500
  );
}

function unseen(value: Announcement | null): value is Announcement {
  if (!valid(value)) return false;
  try {
    return localStorage.getItem(`spbus:announcement:${value.id}`) !== 'seen';
  } catch {
    return true;
  }
}

export function UpdateAnnouncement({ value }: { value: Announcement | null }) {
  const [visible, setVisible] = useState(() => unseen(value));
  const dialog = useRef<HTMLDialogElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!visible || !element) return;
    previousFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    try {
      element.showModal();
      element.querySelector('button')?.focus();
    } catch {
      // Leave the dialog closed if the platform cannot open it.
      element.removeAttribute('open');
    }
    return () => {
      if (element.open) element.close();
      previousFocus.current?.focus();
    };
  }, [visible]);

  function dismiss() {
    if (valid(value)) {
      try {
        localStorage.setItem(`spbus:announcement:${value.id}`, 'seen');
      } catch {
        // Continue this session even if persistent storage is unavailable.
      }
    }
    setVisible(false);
  }

  if (!visible || !valid(value)) return null;
  return (
    <dialog
      className="update-announcement"
      ref={dialog}
      aria-labelledby="announcement-title"
      aria-describedby="announcement-message"
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
    >
      <h2 id="announcement-title">{value.title}</h2>
      <p id="announcement-message">{value.message}</p>
      <button className="primary" onClick={dismiss}>
        Entendi
      </button>
    </dialog>
  );
}
