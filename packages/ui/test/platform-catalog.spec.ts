import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { StynxConfirmDialogComponent } from '@stynx-nyx/angular-ui';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import {
  StynxI18nService,
  StynxPaginationComponent,
  provideDetranAuthenticatedApp,
} from '../src/index.js';

async function setup(catalog: Record<string, string>) {
  TestBed.configureTestingModule({
    providers: [
      provideDetranAuthenticatedApp({
        angular: { apiBaseUrl: '', sessionMode: 'bearer' },
        oidc: {
          oidc: {
            authority: 'https://idp.example.test',
            clientId: 'spec',
            redirectUrl: 'https://app.example.test/',
          },
        },
        i18n: { loadCatalog: async () => catalog },
      }),
    ],
  });
  const i18n = TestBed.inject(StynxI18nService);
  await i18n.initialize();
  return i18n;
}

beforeAll(() =>
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()),
);

describe('textos dos componentes STYNX em provideDetranAuthenticatedApp', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('dado app que só traz o próprio catálogo quando a paginação renderiza então mostra pt-BR, não a chave', async () => {
    await setup({ 'app.title': 'TYX' });
    const fixture = TestBed.createComponent(StynxPaginationComponent);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Anterior');
    expect(text).toContain('Próxima');
    expect(text).toMatch(/Página \d+ \/ \d+/);
    expect(text).not.toContain('ui.pagination');
  });

  it('dado diálogo aberto quando renderiza então o botão de desistir diz Cancelar', async () => {
    await setup({});
    const fixture = TestBed.createComponent(StynxConfirmDialogComponent);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Cancelar');
    expect(text).not.toContain('ui.confirmDialog');
  });

  it('dado app que redefine uma chave do STYNX então vale o texto do app', async () => {
    const i18n = await setup({ 'ui.pagination.next': 'Avançar' });
    expect(i18n.translate('ui.pagination.next')).toBe('Avançar');
    expect(i18n.translate('ui.pagination.previous')).toBe('Anterior');
  });
});
