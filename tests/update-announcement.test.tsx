// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { UpdateAnnouncement } from '../src/client/UpdateAnnouncement.js';

const notice = {
  id: 'release-001',
  enabled: true,
  title: 'Novidades no SPBus',
  message: 'Melhoramos a identificação das previsões.',
};

beforeEach(() => {
  vi.stubGlobal('localStorage', window.localStorage);
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('TC-08 — comunicados de atualização', () => {
  it('mostra comunicado, persiste ao fechar e permite novo ID', () => {
    const view = render(<UpdateAnnouncement value={notice} />);
    expect(screen.getByRole('dialog', { name: notice.title })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Entendi' }));
    expect(localStorage.getItem('spbus:announcement:release-001')).toBe('seen');
    view.unmount();
    const again = render(<UpdateAnnouncement value={notice} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    again.unmount();
    render(<UpdateAnnouncement value={{ ...notice, id: 'release-002' }} />);
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('não apresenta configuração ausente, desativada ou inválida', () => {
    const view = render(<UpdateAnnouncement value={null} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    view.unmount();
    const disabled = render(<UpdateAnnouncement value={{ ...notice, enabled: false }} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    disabled.unmount();
    render(<UpdateAnnouncement value={{ ...notice, id: '' }} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('não bloqueia o aplicativo se o armazenamento falhar', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('indisponível');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('indisponível');
    });
    render(<UpdateAnnouncement value={notice} />);
    fireEvent.click(screen.getByRole('button', { name: 'Entendi' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('fecha pelo Escape sem deixar o diálogo aberto', () => {
    render(<UpdateAnnouncement value={notice} />);
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(localStorage.getItem('spbus:announcement:release-001')).toBe('seen');
  });

  it('move o foco para a ação e o devolve ao elemento anterior', () => {
    const trigger = document.createElement('button');
    document.body.append(trigger);
    trigger.focus();
    render(<UpdateAnnouncement value={notice} />);
    const dismiss = screen.getByRole('button', { name: 'Entendi' });
    expect(document.activeElement).toBe(dismiss);
    fireEvent.click(dismiss);
    expect(document.activeElement).toBe(trigger);
    trigger.remove();
  });
});
