import type { ConciergeState } from './concierge-state';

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
  /** O que ele está fazendo enquanto diz isto. */
  readonly state: ConciergeState;
  readonly sentences: readonly string[];
  readonly actions: readonly (keyof typeof GUIDE_ACTIONS)[];
}

export const GUIDES = {
  waiting: { state: 'searching', sentences: ['Só um instante, estou abrindo o catálogo.'], actions: [] },
  offline: { state: 'empty', sentences: ['{problem}'], actions: [] },

  dish: { state: 'answering', sentences: ['{dish}, no {place}.', 'Tenho {reports} de quem provou.', 'Antes de ir: {goodToKnow}.'], actions: ['openPlace', 'tellDish', 'search'] },
  dishUntold: { state: 'answering', sentences: ['{dish}, no {place}.', 'Ninguém contou como foi ainda.', 'Antes de ir: {goodToKnow}.'], actions: ['openPlace', 'tellDish', 'search'] },
  dishMissing: { state: 'empty', sentences: ['Não achei esse prato no catálogo.'], actions: ['search', 'today'] },

  place: { state: 'answering', sentences: ['Do {place}, conheço {dishes}.'], actions: ['tellPlace', 'search'] },
  placeSignature: { state: 'answering', sentences: ['No {place}, o carro-chefe é {dish}.'], actions: ['openDish', 'tellPlace', 'search'] },
  placeMissing: { state: 'empty', sentences: ['Não achei esse lugar no catálogo.'], actions: ['search', 'today'] },

  list: { state: 'answering', sentences: ['{list}: {chosen} a dedo.'], actions: ['explore', 'search'] },
  listMissing: { state: 'empty', sentences: ['Não achei essa lista.'], actions: ['explore', 'search'] },

  explore: { state: 'answering', sentences: ['Aqui está tudo o que conheço: {dishes} em {places}.'], actions: ['today', 'search'] },
  saved: { state: 'answering', sentences: ['Aqui vão ficar os pratos que você guardar para depois.'], actions: ['today', 'explore'] },
  profile: { state: 'answering', sentences: ['Quanto mais eu souber do seu gosto, melhor eu indico.'], actions: ['today'] },
  profileGuest: { state: 'answering', sentences: ['Quanto mais eu souber do seu gosto, melhor eu indico.'], actions: ['login', 'today'] },
  login: {
    state: 'answering',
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
