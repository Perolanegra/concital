import { Injectable } from '@angular/core';
import { ConciState } from '../../concierge/domain/conci-state';
import { Motion } from '../../concierge/domain/motion';
import { Scenario } from '../../concierge/domain/scenario';
import { Shape } from '../../concierge/domain/shape';
import type { Draft } from './behavior-lab';

const KEY = 'concital.lab.behaviors';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const oneOf =
  <T extends string>(names: Readonly<Record<string, T>>) =>
  (value: unknown): value is T =>
    Object.values(names).some((name) => name === value);
const isState = oneOf(ConciState);
const isShape = oneOf(Shape);
const isMotion = oneOf(Motion);
const isScenario = oneOf(Scenario);

/** Um rascunho guardado por outra versão, com um nome que já não existe, fica de fora. */
function toDraft(value: unknown): Draft | null {
  if (!isRecord(value)) return null;
  const { name, description, state, shape, motion, scenario, locked } = value;
  if (typeof name !== 'string' || typeof description !== 'string' || typeof locked !== 'boolean') return null;
  if (!isState(state) || !isShape(shape) || !isMotion(motion) || !isScenario(scenario)) return null;
  return { name, description, state, shape, motion, scenario, locked };
}

/** Os rascunhos do lab, no localStorage, até entrarem no seed por PR. */
@Injectable()
export class LabDraftStore {
  read(): readonly Draft[] {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      return Array.isArray(saved) ? saved.flatMap((item: unknown) => toDraft(item) ?? []) : [];
    } catch {
      return []; // armazenamento bloqueado ou de outra versão
    }
  }

  write(drafts: readonly Draft[]): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(drafts));
    } catch {
      // Sem armazenamento, os rascunhos duram enquanto a tela estiver aberta.
    }
  }
}
