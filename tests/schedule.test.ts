import { describe, expect, it } from 'vitest';
import { scheduleForStop, scheduledArrival } from '../src/client/schedule.js';

const midnight = Date.parse('2026-12-27T03:00:00Z');
const at = (seconds: number) => midnight + seconds * 1000;

describe('aproximação de programação GTFS', () => {
  it('usa o centro da janela restante e soma o tempo até a parada', () => {
    expect(scheduledArrival(at(3900), midnight, [[3600, 7200, 1200, false]], 300)).toBe(
      new Date(at(4500)).toISOString(),
    );
    expect(scheduledArrival(at(4200), midnight, [[3600, 7200, 1200, false]], 300)).toBe(
      new Date(at(4650)).toISOString(),
    );
  });
  it('calcula partida exata quando o GTFS a informa e aceita horas após meia-noite', () => {
    expect(scheduledArrival(at(25 * 3600 + 60), midnight, [[90000, 93600, 600, true]], 0)).toBe(
      new Date(at(90600)).toISOString(),
    );
  });
  it('ignora faixas inválidas e já encerradas', () => {
    expect(
      scheduledArrival(
        at(7200),
        midnight,
        [
          [0, 3600, 600, false],
          [0, 3, 0, false],
        ],
        0,
      ),
    ).toBeNull();
  });
});

describe('serviço e parada', () => {
  const trip = {
    service: [true, true, true, true, true, true, true, '20260101', '20271231'] as [
      boolean,
      boolean,
      boolean,
      boolean,
      boolean,
      boolean,
      boolean,
      string,
      string,
    ],
    frequencies: [[3600, 7200, 1200, false]] as [number, number, number, boolean][],
    stops: { '123': 300 },
    exceptions: [] as [string, 1 | 2][],
  };
  it('encontra horário para parada e serviço ativos', () => {
    expect(scheduleForStop([trip], '123', at(3900))).toBe(new Date(at(4500)).toISOString());
    expect(scheduleForStop([trip], '999', at(3900))).toBeUndefined();
  });
  it('respeita a exceção de serviço removido', () => {
    expect(
      scheduleForStop([{ ...trip, exceptions: [['20261227', 2]] }], '123', at(3900)),
    ).toBeUndefined();
  });
});
