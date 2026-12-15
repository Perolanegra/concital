/** Catálogo (modelo de dados do plano: Lugar, Prato, Relato, Lista). Campos sem dado ficam null. */
export interface Place {
  id: string;
  name: string;
  /** Outros nomes pelos quais o lugar é conhecido (ex.: Bar do Ney). */
  aliases: string[];
  neighborhood: string | null;
  address: string | null;
  /** Formas de pagamento aceitas. */
  payment: string | null;
  /** O que pode estragar a ida (ex.: só Pix e dinheiro). Aparece no card. */
  goodToKnow: string | null;
}

export interface Report {
  id: string;
  text: string;
  author: string;
  stars: number;
}

export interface Dish {
  id: string;
  name: string;
  placeId: string;
  /** Carro-chefe da casa. */
  signature: boolean;
  priceApprox: string | null;
  /** Ex.: serve dois. */
  portion: string | null;
  tags: string[];
  listIds: string[];
  reports: Report[];
}

export interface DishList {
  id: string;
  name: string;
  description: string | null;
  dishIds: string[];
}

export interface Catalog {
  city: string;
  places: Place[];
  dishes: Dish[];
  lists: DishList[];
}

/** O relato que aparece no card: o com mais estrelas (o primeiro, no empate). */
export function topReport(dish: Dish): Report | null {
  return dish.reports.reduce<Report | null>((best, r) => (!best || r.stars > best.stars ? r : best), null);
}
