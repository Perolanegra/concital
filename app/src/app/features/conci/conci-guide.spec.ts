import type { Routes } from '@angular/router';
import { Dish } from '../../catalog/domain/dish';
import { Place } from '../../catalog/domain/place';
import { Report } from '../../catalog/domain/report';
import { SHELL_ROUTES } from '../../layout/shell.routes';
import { CONCI_SCREENS, guideFor } from './conci-guide';

const place = Place.create({ id: 'piaui', name: 'Piauí', aliases: [], neighborhood: 'Pituba', address: null, payment: null, goodToKnow: 'Só Pix e dinheiro' });
const dish = (signature: boolean, reports: number): Dish =>
  Dish.create({
    id: 'd',
    name: 'Lambreta',
    placeId: 'piaui',
    signature,
    priceApprox: null,
    portion: null,
    tags: [],
    listIds: [],
    reports: Array.from({ length: reports }, (_, i) => Report.create({ id: `r${i}`, text: 'Sinistra.', author: 'Igor', stars: 5 })),
  });

describe('Conci nas telas', () => {
  it('toda tela do app diz como ele está nela', () => {
    const screens: Routes = (SHELL_ROUTES[0].children ?? []).filter((route) => !route.redirectTo);
    const without = screens.filter((route) => !CONCI_SCREENS.some((screen) => screen === route.data?.['conci'])).map((route) => route.path);
    expect(without).toEqual([]);
  });

  it('no prato, diz o prato antes do lugar, os relatos e o que pode estragar a ida', () => {
    const guide = guideFor({ screen: 'dish', item: { dish: dish(true, 1), place } });
    expect(guide.line).toBe('Lambreta, no Piauí. Tenho 1 relato de quem provou. Antes de ir: Só Pix e dinheiro.');
    expect(guide.actions[1]).toEqual({ label: 'Contar como foi', path: ['/relato'], params: { prato: 'd' } });
  });

  it('no lugar, indica o carro-chefe só se houver', () => {
    expect(guideFor({ screen: 'place', place, dishes: [dish(true, 1)] }).line).toBe('No Piauí, o carro-chefe é Lambreta.');
    expect(guideFor({ screen: 'place', place, dishes: [dish(false, 1)] }).line).toBe('Do Piauí, conheço 1 prato.');
  });

  it('não inventa: o que não está no catálogo, ele diz que não achou', () => {
    expect(guideFor({ screen: 'dish', item: null }).line).toContain('Não achei');
  });

  it('no perfil, só oferece entrar quando dá', () => {
    const labels = (canLogIn: boolean): string[] => guideFor({ screen: 'profile', canLogIn }).actions.map((action) => action.label);
    expect(labels(true)).toContain('Entrar ou criar conta');
    expect(labels(false)).not.toContain('Entrar ou criar conta');
  });
});
