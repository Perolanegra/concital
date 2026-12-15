import { optionalText, requiredText } from '../../shared/domain-error';

export interface DishListProps {
  id: string;
  name: string;
  description: string | null;
  dishIds: readonly string[];
}

/** Lista curada de pratos (ex.: Subestimados, Lambretas de Salvador). */
export class DishList {
  private constructor(
    readonly id: string,
    readonly name: string,
    readonly description: string | null,
    readonly dishIds: readonly string[],
  ) {}

  static create(props: DishListProps): DishList {
    return new DishList(requiredText(props.id, 'id da lista'), requiredText(props.name, 'nome da lista'), optionalText(props.description), [...props.dishIds]);
  }
}
