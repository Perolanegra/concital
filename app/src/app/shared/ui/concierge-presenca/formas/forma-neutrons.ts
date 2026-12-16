import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Os nêutrons: as órbitas se montam, se alinham, desabam no núcleo e explodem de novo. O concierge cruza o que sabe.
 * Adaptado do loader de r0n-dev (https://uiverse.io/r0n-dev/stupid-owl-56).
 */
@Component({
  selector: 'app-forma-neutrons',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-forma-neutrons' },
  template: `
    @for (orbit of orbits; track $index) {
      <span
        class="cc-forma-neutrons__orbita"
        [style.--size]="orbit.size"
        [style.--tilt]="orbit.tilt"
        [style.--tumble]="orbit.tumble"
        [style.--shine]="orbit.shine"
      >
        <span class="cc-forma-neutrons__giro" [style.animation-duration.s]="orbit.seconds" [style.animation-direction]="orbit.back ? 'reverse' : 'normal'">
          <span class="cc-forma-neutrons__eletron"></span>
        </span>
      </span>
    }
    @for (dust of dusts; track $index) {
      <span class="cc-forma-neutrons__poeira" [style.left.%]="dust.left" [style.top.%]="dust.top" [style.--size]="dust.size" [style.animation-delay.s]="-dust.delay"></span>
    }
    @for (spark of sparks; track $index) {
      <span class="cc-forma-neutrons__fragmento" [style.--from]="spark.from" [style.--to]="spark.to" [style.--burst]="spark.burst"></span>
    }
    <span class="cc-forma-neutrons__onda"></span>
    <span class="cc-forma-neutrons__onda cc-forma-neutrons__onda--depois"></span>
    <span class="cc-forma-neutrons__nucleo">
      <span class="cc-forma-neutrons__anel"></span>
      <span class="cc-forma-neutrons__anel cc-forma-neutrons__anel--dentro"></span>
      <span class="cc-forma-neutrons__centro"></span>
    </span>
  `,
  styleUrl: './forma-neutrons.scss',
})
export class FormaNeutrons {
  // Medidas em px do desenho, que tem 140.
  /** As órbitas: como cada uma se inclina, como tomba antes de desabar, o brilho e a velocidade. */
  protected readonly orbits = [
    { size: 90, tilt: 'rotateX(68deg) rotateY(12deg) rotateZ(0deg)', tumble: 'rotateX(30deg) rotateY(40deg) rotateZ(90deg)', shine: 1, seconds: 3.7, back: false },
    { size: 114, tilt: 'rotateX(58deg) rotateY(-28deg) rotateZ(25deg)', tumble: 'rotateX(-50deg) rotateY(20deg) rotateZ(-45deg)', shine: 0.85, seconds: 5.2, back: true },
    { size: 54, tilt: 'rotateX(76deg) rotateY(38deg) rotateZ(-15deg)', tumble: 'rotateX(80deg) rotateY(-10deg) rotateZ(30deg)', shine: 1, seconds: 2.3, back: false },
    { size: 132, tilt: 'rotateX(42deg) rotateY(-52deg) rotateZ(40deg)', tumble: 'rotateX(-20deg) rotateY(-80deg) rotateZ(10deg)', shine: 0.7, seconds: 9.3, back: true },
    { size: 102, tilt: 'rotateX(62deg) rotateY(65deg) rotateZ(-45deg)', tumble: 'rotateX(45deg) rotateY(20deg) rotateZ(-90deg)', shine: 0.8, seconds: 7.9, back: true },
    { size: 122, tilt: 'rotateX(84deg) rotateY(-78deg) rotateZ(10deg)', tumble: 'rotateX(-70deg) rotateY(40deg) rotateZ(-30deg)', shine: 0.65, seconds: 11.1, back: false },
    { size: 136, tilt: 'rotateX(48deg) rotateY(22deg) rotateZ(-65deg)', tumble: 'rotateX(30deg) rotateY(-60deg) rotateZ(45deg)', shine: 0.75, seconds: 13.6, back: true },
  ];

  protected readonly dusts = [
    { left: 30, top: 22, size: 1.5, delay: 0.2 },
    { left: 20, top: 75, size: 2, delay: 1.1 },
    { left: 70, top: 15, size: 1, delay: 0.7 },
    { left: 75, top: 80, size: 2, delay: 2.3 },
    { left: 12, top: 45, size: 1.5, delay: 1.8 },
    { left: 88, top: 50, size: 1, delay: 3.1 },
    { left: 82, top: 32, size: 2.5, delay: 0.4 },
    { left: 45, top: 88, size: 1.5, delay: 1.4 },
    { left: 48, top: 10, size: 2, delay: 3.5 },
    { left: 60, top: 28, size: 2, delay: 1.6 },
  ];

  /** Os fragmentos de energia, em % do próprio tamanho: de onde saem, para onde vagam e até onde a explosão os joga. */
  protected readonly sparks = [
    { from: 'translate(-1150%, -650%)', to: 'translate(-1500%, 830%)', burst: 'translate(-2100%, -1500%)' },
    { from: 'translate(1330%, 500%)', to: 'translate(660%, -1330%)', burst: 'translate(1830%, 1660%)' },
    { from: 'translate(330%, -1500%)', to: 'translate(-1000%, 1160%)', burst: 'translate(330%, -2160%)' },
  ];
}
