export interface Announcement {
  id: string;
  enabled: boolean;
  title: string;
  message: string;
}

export const announcement: Announcement | null = {
  id: 'feedback-2026-12-31',
  enabled: true,
  title: 'Atualização do SPBus',
  message:
    'Agora você pode avaliar as previsões de chegada. O feedback é opcional e é apagado após 30 dias. Consulte a política de privacidade para saber mais.',
};
