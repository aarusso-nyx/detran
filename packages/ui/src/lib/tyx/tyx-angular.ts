/* Vendored from aarusso-nyx/TYX@42d5066 design-system/angular/tyx-angular.ts (ADR-0066).
   Only the imports changed; see styles/tyx/README.md before editing. */
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  input,
  model,
  viewChild,
  output,
} from '@angular/core';
import {
  StynxBannerComponent,
  StynxPaginationComponent,
  StynxTableComponent,
} from '@stynx-nyx/angular-ui';

import {
  DetranEmptyStateComponent,
  DetranErrorStateComponent,
  DetranLoadingStateComponent,
} from '../detran-feedback.component.js';
import type { DetranTheme } from '../theme.js';
import type { TyxApp } from './tyx-tokens.js';

/** Porta visual, local ao host. Não modifica a sessão, o tenant ou o tema global. */
@Directive({
  standalone: true,
  selector: '[tyxScope]',
  host: {
    class: 'tyx tyx-bridge',
    '[attr.data-app]': 'app()',
    '[attr.data-theme]': 'theme()',
    '[attr.data-density]': 'density()',
    '[attr.data-org]': 'org()',
    '[attr.data-central]': 'central()',
  },
})
export class TyxScopeDirective {
  readonly app = input.required<TyxApp>({ alias: 'tyxScope' });
  readonly theme = input<DetranTheme>('light', { alias: 'tyxTheme' });
  readonly density = input<'compact' | 'regular'>('regular', {
    alias: 'tyxDensity',
  });
  readonly central = input<'verde' | 'marfim' | null>(null, {
    alias: 'tyxCentral',
  });
  readonly org = input<string | null>(null, { alias: 'tyxOrg' });
}

export type TyxPage = { pageIndex: number; pageSize: number };
export type TyxGridState = 'ready' | 'loading' | 'error' | 'forbidden';
export type TyxColumn<T> = { key: keyof T & string; label: string };

/** A página já vem ordenada, filtrada e traduzida pela aplicação. */
@Component({
  standalone: true,
  selector: 'tyx-grid',
  imports: [
    StynxTableComponent,
    StynxPaginationComponent,
    DetranErrorStateComponent,
    DetranLoadingStateComponent,
    DetranEmptyStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <span
        class="tyx-page-status tyx-sr"
        role="status"
        aria-atomic="true"
      ></span>
      @switch (state()) {
        @case ('loading') {
          <div role="status"><detran-loading-state /></div>
        }
        @case ('forbidden') {
          <p role="alert" tabindex="-1">
            Seu perfil não permite consultar esta lista.
          </p>
        }
        @case ('error') {
          <div role="alert">
            <detran-error-state
              title="Não foi possível carregar a lista."
              message="Verifique a conexão e tente novamente."
            />
          </div>
          <button type="button" (click)="tryAgain()">Tentar novamente</button>
        }
        @case ('ready') {
          @if (rows().length) {
            <div
              class="tyx-grid-scroll"
              role="region"
              [attr.aria-label]="label()"
              tabindex="0"
            >
              @if (rowAction(); as action) {
                <table class="tyx-table">
                  <caption class="tyx-sr">
                    {{
                      label()
                    }}
                  </caption>
                  <thead>
                    <tr>
                      @for (column of columns(); track column.key) {
                        <th scope="col">{{ column.label }}</th>
                      }
                      <th scope="col">Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (row of rows(); track track()(row)) {
                      <tr>
                        @for (column of columns(); track column.key) {
                          @if ($first) {
                            <th scope="row">{{ row[column.key] }}</th>
                          } @else {
                            <td>{{ row[column.key] }}</td>
                          }
                        }
                        <td>
                          <button
                            type="button"
                            class="tyx-row-action"
                            [attr.aria-label]="action + ' ' + track()(row)"
                            (click)="activate.emit(row)"
                          >
                            {{ action }}
                          </button>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              } @else {
                <stynx-table
                  [columns]="columns()"
                  [rows]="rows()"
                  [rowTrackBy]="track()"
                />
              }
            </div>
            @if (total() > size()) {
              <stynx-pagination
                [totalItems]="total()"
                [page]="page()"
                [pageSizeInput]="size()"
                (pageChange)="changePage($event)"
              />
            }
            <p class="tyx-total">{{ total() }} no total</p>
          } @else {
            <div role="status" tabindex="-1">
              <detran-empty-state
                title="Nenhum registro"
                message="Verifique os filtros aplicados."
              />
            </div>
          }
        }
      }
    </div>
  `,
})
export class TyxGridComponent<T extends Record<string, unknown>> {
  readonly label = input.required<string>();
  readonly columns = input.required<TyxColumn<T>[]>();
  readonly rows = input.required<T[]>();
  readonly track = input.required<(row: T) => string | number>();
  readonly state = input<TyxGridState>('ready');
  readonly page = input.required<number>();
  readonly size = input.required<number>();
  readonly total = input.required<number>();
  readonly rowAction = input<string>();
  readonly activate = output<T>();
  readonly pageChange = output<TyxPage>();
  readonly retry = output<void>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private pending: 'next' | 'previous' | 'retry' | null = null;

  constructor() {
    // A paginação STYNX desabilita o botão acionado ao chegar ao limite e o
    // navegador devolve o foco ao documento. Depois da nova página, o foco volta
    // para a paginação, ou para a região da tabela se ela não existir mais.
    effect(() => {
      this.page();
      this.rows();
      this.state();
      this.label();
      this.columns();
      this.rowAction();
      this.size();
      this.total();
      afterNextRender(
        () => {
          this.describeStynx();
          if (this.pending) this.restoreFocus();
        },
        { injector: this.injector },
      );
    });
  }

  // O STYNX 1.5 não expõe entradas para a legenda, os escopos e o nome da navegação.
  private describeStynx(): void {
    const host = this.host.nativeElement;
    const table = host.querySelector<HTMLTableElement>('stynx-table table');
    if (table) {
      const caption = table.createCaption();
      caption.classList.add('tyx-sr');
      if (caption.textContent !== this.label())
        caption.textContent = this.label();
      table
        .querySelectorAll('thead th')
        .forEach((th) => th.setAttribute('scope', 'col'));
    }
    const nav = host.querySelector('stynx-pagination nav');
    nav?.setAttribute('aria-label', 'Paginação de ' + this.label());
    // O STYNX desmonta a navegação enquanto a página carrega. Mantenha o
    // anúncio montado e use a tradução da paginação como única fonte.
    const index = nav?.querySelector('span');
    const status = host.querySelector('.tyx-page-status');
    if (status) {
      const text = index?.textContent ?? '';
      if (status.textContent !== text) status.textContent = text;
      index?.setAttribute('aria-hidden', 'true');
    }
  }

  protected tryAgain(): void {
    this.pending = 'retry';
    this.retry.emit();
  }

  protected changePage(event: TyxPage): void {
    const host = this.host.nativeElement;
    this.pending = host.contains(host.ownerDocument.activeElement)
      ? event.pageIndex > this.page()
        ? 'next'
        : 'previous'
      : null;
    this.pageChange.emit(event);
  }

  private restoreFocus(): void {
    const host = this.host.nativeElement;
    const active = host.ownerDocument.activeElement;
    const lost =
      !active ||
      active === host.ownerDocument.body ||
      active.matches(':disabled');
    const buttons = [
      ...host.querySelectorAll<HTMLButtonElement>('.stynx-pagination button'),
    ];
    if (!buttons.length && this.state() === 'loading') return;
    const direction = this.pending;
    this.pending = null;
    if (!lost) return;
    const preferred =
      direction === 'next' ? buttons[buttons.length - 1] : buttons[0];
    const grid = host.querySelector<HTMLElement>('.tyx-grid-scroll');
    const target =
      (direction === 'retry' ? grid : null) ??
      [preferred, ...buttons].find((button) => button && !button.disabled) ??
      grid ??
      host.querySelector<HTMLElement>('button:enabled, [tabindex="-1"]');
    target?.focus();
  }
}

let nextId = 0;

@Component({
  selector: 'tyx-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tyx-field' },
  template: `
    <label [for]="id">{{ label() }}</label>
    <input
      #control
      [id]="id"
      [type]="type()"
      [value]="value()"
      [required]="required()"
      [attr.aria-invalid]="error() ? 'true' : null"
      [attr.aria-describedby]="error() || hint() ? id + '-detail' : null"
      (input)="value.set(control.value)"
    />
    <small [id]="id + '-detail'" [class.tyx-field-error]="!!error()">{{
      error() || hint()
    }}</small>
  `,
})
export class TyxFieldComponent {
  protected readonly id = 'tyx-control-' + ++nextId;
  private readonly control =
    viewChild.required<ElementRef<HTMLInputElement>>('control');
  readonly label = input.required<string>();
  readonly type = input<'text' | 'search' | 'date'>('text');
  readonly required = input(false);
  readonly value = model('');
  readonly hint = input('');
  readonly error = input('');
  focus(): void {
    this.control().nativeElement.focus();
  }
}

export type TyxFilters = { query: string; group: string };

@Component({
  selector: 'tyx-filters',
  standalone: true,
  imports: [TyxFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tyx-tools" role="search" [attr.aria-label]="label()">
      <tyx-field
        #search
        type="search"
        [label]="label()"
        [value]="filters().query"
        [error]="queryError()"
        (valueChange)="change($event, filters().group)"
      />
      <label class="tyx-field"
        >Grupo
        <select #select (change)="change(filters().query, select.value)">
          <option value="" [selected]="!filters().group">
            Todos os grupos
          </option>
          @for (group of groups(); track group) {
            <option [value]="group" [selected]="filters().group === group">
              {{ group }}
            </option>
          }
        </select>
      </label>
      <button
        type="button"
        class="tyx-btn"
        (click)="change('', ''); search.focus()"
      >
        Limpar filtros
      </button>
    </div>
  `,
})
export class TyxFiltersComponent {
  readonly label = input('Buscar na fila');
  readonly queryError = input('');
  readonly groups = input.required<string[]>();
  readonly filters = model<TyxFilters>({ query: '', group: '' });
  protected change(query: string, group: string): void {
    this.filters.set({ query, group });
  }
}

@Component({
  selector: 'tyx-app-switcher',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="tyx-field"
      >{{ label() }}
      <select #select (change)="choose(select.value)">
        @for (item of items(); track item.id) {
          <option [value]="item.id" [selected]="current() === item.id">
            {{ item.label }}
          </option>
        }
      </select>
    </label>
  `,
})
export class TyxAppSwitcherComponent {
  readonly label = input('Aplicação');
  readonly items =
    input.required<ReadonlyArray<{ id: TyxApp; label: string }>>();
  readonly current = input.required<TyxApp>();
  readonly selected = output<TyxApp>();
  protected choose(id: string): void {
    const item = this.items().find((option) => option.id === id);
    if (item) this.selected.emit(item.id);
  }
}

export type TyxTone = 'info' | 'success' | 'warning' | 'error';

@Component({
  selector: 'tyx-notice',
  standalone: true,
  imports: [StynxBannerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="status" aria-atomic="true">
      @if (message() && tone() !== 'error') {
        <stynx-banner [tone]="tone()" [title]="title()" [message]="message()" />
      }
    </div>
    <div role="alert" aria-atomic="true">
      @if (message() && tone() === 'error') {
        <stynx-banner tone="error" [title]="title()" [message]="message()" />
      }
    </div>
    @if (message() && action()) {
      <button type="button" class="tyx-btn" (click)="activated.emit()">
        {{ action() }}
      </button>
    }
  `,
})
export class TyxNoticeComponent {
  readonly tone = input<TyxTone>('info');
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly action = input('');
  readonly activated = output<void>();
}

@Component({
  selector: 'tyx-confirm',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #dialog
      class="tyx-panel tyx-dialog"
      [attr.aria-labelledby]="id"
      [attr.aria-describedby]="id + '-message'"
      (cancel)="$event.preventDefault(); decide('cancel')"
      (close)="closed()"
    >
      <h2 [id]="id">{{ title() }}</h2>
      <p [id]="id + '-message'">{{ message() }}</p>
      <div class="tyx-actions">
        <button
          type="button"
          autofocus
          class="tyx-btn"
          (click)="decide('cancel')"
        >
          Cancelar
        </button>
        <button
          type="button"
          class="tyx-btn primary"
          (click)="decide('confirm')"
        >
          {{ confirmLabel() }}
        </button>
      </div>
    </dialog>
  `,
})
export class TyxConfirmComponent {
  protected readonly id = 'tyx-confirm-' + ++nextId;
  private readonly dialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input('Confirmar');
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
  private pending = false;

  open(): void {
    if (this.pending) return;
    const dialog = this.dialog().nativeElement;
    dialog.returnValue = '';
    dialog.showModal();
    this.pending = true;
  }

  // O evento close pode chegar depois da próxima ativação da linha.
  // Resolva a escolha antes de aceitar outra e ignore eventos de sessões anteriores.
  protected decide(value: 'confirm' | 'cancel'): void {
    const dialog = this.dialog().nativeElement;
    if (!this.pending || !dialog.open) return;
    dialog.close(value);
    this.closed();
  }

  protected closed(): void {
    const dialog = this.dialog().nativeElement;
    if (!this.pending || dialog.open) return;
    this.pending = false;
    if (dialog.returnValue === 'confirm') this.confirmed.emit();
    else this.cancelled.emit();
  }
}
