import { InjectionToken } from '@angular/core';
import { environment } from '../../environments/environment';

/** Endereço da API em Go; null quando esta versão do app só lê a semente (a prévia e o site publicado). */
export const API_URL = new InjectionToken<string | null>('API_URL', { providedIn: 'root', factory: () => environment.apiUrl });
