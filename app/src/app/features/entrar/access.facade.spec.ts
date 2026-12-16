import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { NavController } from '@ionic/angular/nav-controller';
import { type Observable, of, throwError } from 'rxjs';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { AccessError } from '../../identity/domain/session';
import { AccessFacade } from './access.facade';

const attempt = { name: 'Ana', email: 'ana@exemplo.com', password: 'segredo-123' };

function setup(answer: Observable<unknown>) {
  const [login, register, reload, navigateRoot] = [vi.fn(() => answer), vi.fn(() => answer), vi.fn(), vi.fn().mockResolvedValue(true)];
  TestBed.configureTestingModule({
    providers: [
      AccessFacade,
      { provide: IdentityFacade, useValue: { login, register } },
      { provide: CatalogFacade, useValue: { reload } },
      { provide: NavController, useValue: { navigateRoot } },
      { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap({ para: '/relato' }) } } },
    ],
  });
  return { access: TestBed.inject(AccessFacade), login, register, reload, navigateRoot };
}

describe('AccessFacade', () => {
  it('entra, lê o catálogo de novo e leva a pessoa para onde ela ia', () => {
    const { access, login, reload, navigateRoot } = setup(of(null));
    access.submit(attempt);
    expect(login).toHaveBeenCalledWith('ana@exemplo.com', 'segredo-123');
    expect(reload).toHaveBeenCalledOnce();
    expect(navigateRoot).toHaveBeenCalledWith('/relato');
  });

  it('criando conta, cadastra com o nome', () => {
    const { access, login, register } = setup(of(null));
    access.creating.set(true);
    access.submit(attempt);
    expect(register).toHaveBeenCalledWith('Ana', 'ana@exemplo.com', 'segredo-123');
    expect(login).not.toHaveBeenCalled();
  });

  it('se não deu, diz por quê e deixa tentar de novo', () => {
    const { access, navigateRoot } = setup(throwError(() => new AccessError('bad-login')));
    access.submit(attempt);
    expect(access.error()).toBe('E-mail ou senha não conferem.');
    expect(access.sending()).toBe(false);
    expect(navigateRoot).not.toHaveBeenCalled();
  });
});
