import { Observable, of } from 'rxjs';

/** Se o elemento está à vista. Uma tela guardada pelo Ionic, escondida, conta como fora de vista. */
export const inView = (element: Element): Observable<boolean> =>
  typeof IntersectionObserver === 'undefined'
    ? of(true)
    : new Observable((subscriber) => {
        const observer = new IntersectionObserver((entries) => subscriber.next(entries.at(-1)?.isIntersecting ?? false));
        observer.observe(element);
        return () => observer.disconnect();
      });
