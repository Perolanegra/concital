import { Injectable, signal } from '@angular/core';

/** Uma área do menu pode tomar a tela inteira por um momento (a busca, ao digitar): enquanto isso, o menu some. */
@Injectable({ providedIn: 'root' })
export class FullScreen {
  readonly on = signal(false);
}
