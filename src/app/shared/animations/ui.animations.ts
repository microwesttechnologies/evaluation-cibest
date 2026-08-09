import { animate, query, stagger, style, transition, trigger } from '@angular/animations';

export const pageEnter = trigger('pageEnter', [
  transition(':enter', [
    style({ opacity: 0, transform: 'translateY(14px)' }),
    animate(
      '360ms cubic-bezier(0.22, 1, 0.36, 1)',
      style({ opacity: 1, transform: 'translateY(0)' })
    ),
  ]),
]);

export const listStagger = trigger('listStagger', [
  transition('* => *', [
    query(
      ':enter',
      [
        style({ opacity: 0, transform: 'translateY(12px) scale(0.98)' }),
        stagger(
          55,
          animate(
            '280ms cubic-bezier(0.22, 1, 0.36, 1)',
            style({ opacity: 1, transform: 'translateY(0) scale(1)' })
          )
        ),
      ],
      { optional: true }
    ),
  ]),
]);

export const panelSwap = trigger('panelSwap', [
  transition('* => *', [
    style({ opacity: 0, transform: 'translateX(12px)' }),
    animate(
      '260ms cubic-bezier(0.22, 1, 0.36, 1)',
      style({ opacity: 1, transform: 'translateX(0)' })
    ),
  ]),
]);
