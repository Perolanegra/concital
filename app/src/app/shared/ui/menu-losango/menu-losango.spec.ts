import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FOCUS_MS, MenuLosango } from './menu-losango';

describe('MenuLosango', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });
  afterEach(() => vi.useRealTimers());

  function render() {
    const fixture = TestBed.createComponent(MenuLosango);
    const el: HTMLElement = fixture.nativeElement;
    const reports = vi.fn();
    fixture.componentInstance.newReport.subscribe(reports);
    const click = (selector: string): void => {
      el.querySelector<HTMLElement>(selector)?.click();
      fixture.detectChanges();
    };
    const wait = (ms: number): void => {
      vi.advanceTimersByTime(ms);
      fixture.detectChanges();
    };
    const label = (): string | null | undefined => el.querySelector('.cc-menu__button')?.getAttribute('aria-label');
    fixture.detectChanges();
    return { el, reports, click, wait, label };
  }

  it('abre com o novo relato em foco, que se solta sozinho com o menu ainda aberto', () => {
    const { el, click, wait, label } = render();
    expect(label()).toBe('Abrir o menu');
    click('.cc-menu__button');
    expect(el.classList).toContain('cc-menu--focus');
    expect(label()).toBe('Novo relato');
    wait(FOCUS_MS);
    expect(el.classList).not.toContain('cc-menu--focus');
    expect(el.classList).toContain('cc-menu--open');
  });

  it('só pede o novo relato quando já está aberto', () => {
    const { reports, click } = render();
    click('.cc-menu__button');
    expect(reports).not.toHaveBeenCalled();
    click('.cc-menu__button');
    expect(reports).toHaveBeenCalledTimes(1);
  });

  it('tocar fora fecha e cancela o foco pendente', () => {
    const { el, click, wait } = render();
    click('.cc-menu__button');
    click('.cc-menu__veil');
    wait(FOCUS_MS);
    expect(el.classList).not.toContain('cc-menu--open');
  });
});
