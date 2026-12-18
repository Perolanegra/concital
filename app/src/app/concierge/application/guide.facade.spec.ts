import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { Routes } from '@angular/router';
import { CatalogFacade, type CatalogState } from '../../catalog/application/catalog.facade';
import { toCatalog } from '../../catalog/infrastructure/catalog.mapper';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { SHELL_ROUTES } from '../../layout/shell.routes';
import { provideConcierge } from '../concierge.providers';
import { CONCI_SCREENS, type ViewedScreen } from '../domain/conci-screen';
import { ConciState } from '../domain/conci-state';
import type { Guide } from '../domain/guide';
import { GuideFacade } from './guide.facade';

const place = { aliases: [], address: null, payment: null, goodToKnow: null };
const dish = { signature: false, priceApprox: null, portion: null, tags: [], listIds: [], reports: [] };
const catalog = toCatalog({
  city: 'Salvador',
  places: [
    { ...place, id: 'piaui', name: 'Piauí', neighborhood: 'Pituba', goodToKnow: 'Só Pix e dinheiro' },
    { ...place, id: 'lambao', name: 'Dom Lambão', neighborhood: null },
  ],
  dishes: [
    { ...dish, id: 'l1', name: 'Lambreta', placeId: 'piaui', signature: true, reports: [{ id: 'r1', text: 'Sinistra.', author: 'Igor', stars: 5 }] },
    { ...dish, id: 'l2', name: 'Moela', placeId: 'lambao' },
  ],
  lists: [{ id: 'lista', name: 'Petiscos', description: null, dishIds: ['l1', 'l2'] }],
});

function guide(screen: ViewedScreen, id = '', { state = { status: 'ready', catalog }, available = true }: { state?: CatalogState; available?: boolean } = {}): Guide {
  TestBed.resetTestingModule().configureTestingModule({
    providers: [provideConcierge(), { provide: CatalogFacade, useValue: { state: signal(state) } }, { provide: IdentityFacade, useValue: { available, user: signal(null) } }],
  });
  return TestBed.inject(GuideFacade).guideFor(signal(screen), signal(id))();
}

describe('o Conci nas telas', () => {
  it('toda tela do app diz como ele está nela', () => {
    const screens: Routes = (SHELL_ROUTES[0].children ?? []).filter((route) => !route.redirectTo);
    const without = screens.filter((route) => !CONCI_SCREENS.some((screen) => screen === route.data?.['conci'])).map((route) => route.path);
    expect(without).toEqual([]);
  });

  it('no prato, diz o prato antes do lugar, os relatos e o que pode estragar a ida', () => {
    const { line, actions } = guide('dish', 'l1');
    expect(line).toBe('Lambreta, no Piauí. Tenho 1 relato de quem provou. Antes de ir: Só Pix e dinheiro.');
    expect(actions[1]).toEqual({ label: 'Contar como foi', path: ['/relato'], params: { prato: 'l1' } });
  });

  it('o que não se sabe do prato não é dito', () => {
    expect(guide('dish', 'l2').line).toBe('Moela, no Dom Lambão. Ninguém contou como foi ainda.');
  });

  it('no lugar, indica o carro-chefe só se houver', () => {
    expect(guide('place', 'piaui').line).toBe('No Piauí, o carro-chefe é Lambreta.');
    expect(guide('place', 'piaui').actions[0]).toEqual({ label: 'Abrir Lambreta', path: ['/prato', 'l1'] });
    expect(guide('place', 'lambao').line).toBe('Do Dom Lambão, conheço 1 prato.');
  });

  it('conta o que há na lista e no catálogo inteiro', () => {
    expect(guide('list', 'lista').line).toBe('Petiscos: 2 pratos escolhidos a dedo.');
    expect(guide('explore').line).toBe('Aqui está tudo o que conheço: 2 pratos em 2 lugares.');
  });

  it('não inventa: o que não está no catálogo, ele diz que não achou', () => {
    const screens: readonly ViewedScreen[] = ['dish', 'place', 'list'];
    for (const screen of screens) expect(guide(screen, 'nao-existe')).toMatchObject({ behavior: { state: ConciState.Empty }, line: expect.stringContaining('Não achei') });
  });

  it('sem o catálogo, espera por ele ou diz o problema; o que não depende dele segue igual', () => {
    const error: CatalogState = { status: 'error', message: 'Sem conexão.' };
    expect(guide('dish', 'l1', { state: { status: 'loading' } }).behavior.state).toBe(ConciState.Searching);
    expect(guide('dish', 'l1', { state: error })).toMatchObject({ behavior: { state: ConciState.Empty }, line: 'Sem conexão.' });
    expect(guide('saved', '', { state: error }).behavior.state).toBe(ConciState.Answering);
  });

  it('no perfil, só oferece entrar quando dá', () => {
    const labels = (available: boolean): string[] => guide('profile', '', { available }).actions.map((action) => action.label);
    expect(labels(true)).toContain('Entrar ou criar conta');
    expect(labels(false)).not.toContain('Entrar ou criar conta');
  });
});
