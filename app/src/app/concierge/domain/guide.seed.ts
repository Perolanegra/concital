import { BehaviorState } from './behavior';
import { BEHAVIORS } from './behaviors.seed';
import { ConciState } from './conci-state';
import { Motion } from './motion';
import { Scenario } from './scenario';
import { Shape } from './shape';

/**
 * O que o Conci sabe dizer, só em dados: para mudar uma frase ou um caminho, é aqui. O que vai entre chaves é um fato do
 * que a pessoa está vendo; quem os preenche é `Guide.create`, e a frase ou o caminho sem o seu fato não aparece.
 */
export const GUIDE_FACTS = ['dish', 'dishId', 'place', 'placeId', 'goodToKnow', 'list', 'reports', 'dishes', 'places', 'chosen', 'problem'] as const;
export type GuideFact = (typeof GUIDE_FACTS)[number];

export interface ActionSeed {
  readonly label: string;
  readonly path: readonly string[];
  readonly params?: Readonly<Record<string, string>>;
}

export const GUIDE_ACTIONS = {
  search: { label: 'Procurar outra coisa', path: ['/buscar'] },
  explore: { label: 'Ver todos os pratos e lugares', path: ['/explorar'] },
  today: { label: 'Ver o que sugiro hoje', path: ['/concierge'] },
  login: { label: 'Entrar ou criar conta', path: ['/entrar'] },
  openDish: { label: 'Abrir {dish}', path: ['/prato', '{dishId}'] },
  openPlace: { label: 'Conhecer o lugar', path: ['/lugar', '{placeId}'] },
  tellDish: { label: 'Contar como foi', path: ['/relato'], params: { prato: '{dishId}' } },
  tellPlace: { label: 'Contar como foi', path: ['/relato'], params: { lugar: '{placeId}' } },
} as const satisfies Record<string, ActionSeed>;

export interface GuideSeed {
  /** O que ele está fazendo enquanto diz isto, e como aparece. */
  readonly behavior: BehaviorState;
  readonly sentences: readonly string[];
  readonly actions: readonly (keyof typeof GUIDE_ACTIONS)[];
}

/** Respondendo: o anel de fogo aos pulinhos, de dia. Só o painel do Conci o usa. */
const ANSWERING = BehaviorState.create({ state: ConciState.Answering, behavior: { shape: Shape.Sun2d, motion: Motion.Hop, scenario: Scenario.Day } });

export const GUIDES = {
  waiting: { behavior: BEHAVIORS.cometSearch, sentences: ['Só um instante, estou abrindo o catálogo.'], actions: [] },
  offline: { behavior: BEHAVIORS.fallingLeaf, sentences: ['{problem}'], actions: [] },

  dish: { behavior: ANSWERING, sentences: ['{dish}, no {place}.', 'Tenho {reports} de quem provou.', 'Antes de ir: {goodToKnow}.'], actions: ['openPlace', 'tellDish', 'search'] },
  dishUntold: { behavior: ANSWERING, sentences: ['{dish}, no {place}.', 'Ninguém contou como foi ainda.', 'Antes de ir: {goodToKnow}.'], actions: ['openPlace', 'tellDish', 'search'] },
  dishMissing: { behavior: BEHAVIORS.fallingLeaf, sentences: ['Não achei esse prato no catálogo.'], actions: ['search', 'today'] },

  place: { behavior: ANSWERING, sentences: ['Do {place}, conheço {dishes}.'], actions: ['tellPlace', 'search'] },
  placeSignature: { behavior: ANSWERING, sentences: ['No {place}, o carro-chefe é {dish}.'], actions: ['openDish', 'tellPlace', 'search'] },
  placeMissing: { behavior: BEHAVIORS.fallingLeaf, sentences: ['Não achei esse lugar no catálogo.'], actions: ['search', 'today'] },

  list: { behavior: ANSWERING, sentences: ['{list}: {chosen} a dedo.'], actions: ['explore', 'search'] },
  listMissing: { behavior: BEHAVIORS.fallingLeaf, sentences: ['Não achei essa lista.'], actions: ['explore', 'search'] },

  explore: { behavior: ANSWERING, sentences: ['Aqui está tudo o que conheço: {dishes} em {places}.'], actions: ['today', 'search'] },
  saved: { behavior: ANSWERING, sentences: ['Aqui vão ficar os pratos que você guardar para depois.'], actions: ['today', 'explore'] },
  profile: { behavior: ANSWERING, sentences: ['Quanto mais eu souber do seu gosto, melhor eu indico.'], actions: ['today'] },
  profileGuest: { behavior: ANSWERING, sentences: ['Quanto mais eu souber do seu gosto, melhor eu indico.'], actions: ['login', 'today'] },
  login: {
    behavior: ANSWERING,
    sentences: ['Com uma conta, você conta como foi e dá estrela aos relatos.', 'Para procurar, não precisa.'],
    actions: ['search', 'today'],
  },
} as const satisfies Record<string, GuideSeed>;

export type GuideKey = keyof typeof GUIDES;

/** Como se conta cada coisa: uma, ou mais de uma. */
export const NOUNS = {
  dish: ['prato', 'pratos'],
  place: ['lugar', 'lugares'],
  report: ['relato', 'relatos'],
  chosenDish: ['prato escolhido', 'pratos escolhidos'],
} as const satisfies Record<string, readonly [one: string, many: string]>;
