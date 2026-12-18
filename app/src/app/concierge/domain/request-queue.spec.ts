import { ConciOwner } from './owner';
import { RequestQueue } from './request-queue';

describe('RequestQueue', () => {
  it('de cada dono fica só o mais novo, e ele passa a ser o mais recente', () => {
    const queue = new RequestQueue<string>();
    queue.put(ConciOwner.Home, 'a');
    queue.put(ConciOwner.Search, 'b');
    expect(queue.put(ConciOwner.Home, 'c')).toBe('a');
    expect(queue.takeNewest()).toEqual({ newest: 'c', discarded: ['b'] });
  });

  it('o dono que deixou de valer sai', () => {
    const queue = new RequestQueue<string>();
    queue.put(ConciOwner.Home, 'a');
    queue.put(ConciOwner.Search, 'b');
    queue.drop(ConciOwner.Search);
    expect(queue.takeNewest().newest).toBe('a');
  });

  it('depois de entregar o mais novo, fica vazia', () => {
    const queue = new RequestQueue<string>();
    queue.put(ConciOwner.Home, 'a');
    queue.takeNewest();
    expect(queue.takeNewest()).toEqual({ newest: undefined, discarded: [] });
  });
});
