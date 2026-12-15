import { TestBed } from '@angular/core/testing';
import { CampoResposta } from './campo-resposta';

function setup(replyingTo: string | null = null): { el: HTMLElement; sent: string[]; type: (text: string) => void; detect: () => void } {
  const fixture = TestBed.createComponent(CampoResposta);
  fixture.componentRef.setInput('replyingTo', replyingTo);
  const sent: string[] = [];
  fixture.componentInstance.send.subscribe((text) => sent.push(text));
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const type = (text: string): void => {
    const input = el.querySelector<HTMLInputElement>('.cc-reply__input');
    if (!input) throw new Error('sem campo');
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  return { el, sent, type, detect: () => fixture.detectChanges() };
}

describe('CampoResposta', () => {
  it('o limpar só aparece com texto; enviar manda o texto aparado e esvazia o campo', () => {
    const { el, sent, type, detect } = setup();
    expect(el.querySelector('[aria-label="Limpar"]')).toBeNull();
    type('  Fui ontem, vale  ');
    expect(el.querySelector('[aria-label="Limpar"]')).not.toBeNull();
    el.querySelector('form')?.dispatchEvent(new Event('submit'));
    detect();
    expect(sent).toEqual(['Fui ontem, vale']);
    expect(el.querySelector('[aria-label="Limpar"]')).toBeNull();
  });

  it('respondendo: mostra a citação com o autor', () => {
    const { el } = setup('Igor');
    expect(el.querySelector('.cc-reply__quote')?.textContent).toContain('Respondendo a Igor');
  });
});
