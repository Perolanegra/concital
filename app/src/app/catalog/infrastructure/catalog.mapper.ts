import { Catalog } from '../domain/catalog';
import { Dish } from '../domain/dish';
import { DishList } from '../domain/dish-list';
import { Place } from '../domain/place';
import { Report } from '../domain/report';
import type { CatalogDto } from './catalog.dto';

/** DTO → domínio: cada entidade passa pela factory dela (que valida). */
export function toCatalog(dto: CatalogDto): Catalog {
  return Catalog.create({
    city: dto.city,
    places: dto.places.map((p) => Place.create({ ...p, reports: p.reports?.map((r) => Report.create(r)) })),
    dishes: dto.dishes.map((d) => Dish.create({ ...d, reports: d.reports.map((r) => Report.create(r)) })),
    lists: dto.lists.map((l) => DishList.create(l)),
  });
}
