import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  TyxAppSwitcherComponent,
  TyxScopeDirective,
} from '../src/lib/tyx/tyx-angular.js';
import { TYX_GROUP_NAMES, TYX_PRODUCTS } from '../src/lib/tyx/tyx-products.js';
import { tokens, type TyxApp } from '../src/lib/tyx/tyx-tokens.js';

beforeAll(() =>
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()),
);
afterEach(() => TestBed.resetTestingModule());

const KEYS: readonly TyxApp[] = [
  'central',
  'pauta',
  'campo',
  'informe',
  'atlas',
  'portal',
  'clinica',
];

// Applied as a call, not `@Component` syntax: test files fall outside tsconfig.json, so the
// vitest transform would leave a decorator untransformed for Node to choke on.
class ScopeHostComponent {
  readonly app = signal<TyxApp>('pauta');
  readonly theme = signal<'light' | 'dark'>('light');
}
Component({
  standalone: true,
  imports: [TyxScopeDirective],
  template: `<div [tyxScope]="app()" [tyxTheme]="theme()" tyxDensity="compact">x</div>`,
})(ScopeHostComponent);

describe('TYX design system (ADR-0066)', () => {
  it('pins the vendored TYX edition and the seven product keys of TYX ADR 0006', () => {
    expect(tokens.version).toBe('0.9.0');
    expect(Object.keys(tokens.semantic.app).sort()).toEqual([...KEYS].sort());
    expect(Object.keys(TYX_PRODUCTS).sort()).toEqual([...KEYS].sort());
  });

  it('projects commercial names from the kit with accents preserved', () => {
    for (const key of KEYS) {
      expect(TYX_PRODUCTS[key].key).toBe(key);
      if (key !== 'campo') {
        expect(TYX_PRODUCTS[key].name).toBe(tokens.kit.produtos[key].nome);
      }
      expect(TYX_PRODUCTS[key].name).toMatch(/^TYX /);
    }
    expect(TYX_PRODUCTS.clinica.name).toBe('TYX Clínica');
    // Owner rename of 2026-12-16, ahead of the TYX kit.
    expect(tokens.kit.produtos.campo.nome).toBe('TYX Campo');
    expect(TYX_PRODUCTS.campo.name).toBe('TYX Talão');
    expect(TYX_PRODUCTS.pauta.legacy).toBe('RAIT');
    expect(TYX_PRODUCTS.informe.legacy).toBe('BOAT');
  });

  it('keeps Central and Portal transversal to the three groups', () => {
    expect(TYX_PRODUCTS.central.groups).toHaveLength(3);
    expect(TYX_PRODUCTS.portal.groups).toHaveLength(3);
    expect(TYX_PRODUCTS.campo.groups).toEqual(['fiscalizacao']);
    expect(TYX_PRODUCTS.atlas.groups).toEqual(['sinistros']);
    expect(TYX_PRODUCTS.clinica.groups).toEqual(['habilitacao']);
    expect(Object.values(TYX_GROUP_NAMES)).toEqual([
      'TYX Fiscalização',
      'TYX Sinistros',
      'TYX Habilitação',
    ]);
  });

  it('scopes the bridge on the host only, without touching the document', async () => {
    await TestBed.configureTestingModule({
      imports: [ScopeHostComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(ScopeHostComponent);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement.querySelector('div');
    expect(host.classList.contains('tyx')).toBe(true);
    expect(host.classList.contains('tyx-bridge')).toBe(true);
    expect(host.dataset['app']).toBe('pauta');
    expect(host.dataset['theme']).toBe('light');
    expect(host.dataset['density']).toBe('compact');
    expect(host.hasAttribute('data-org')).toBe(false);

    fixture.componentInstance.app.set('central');
    fixture.componentInstance.theme.set('dark');
    fixture.detectChanges();
    expect(host.dataset['app']).toBe('central');
    expect(host.dataset['theme']).toBe('dark');
    expect(document.documentElement.classList.contains('tyx')).toBe(false);
  });

  it('switches only among the authorised items it receives', async () => {
    await TestBed.configureTestingModule({
      imports: [TyxAppSwitcherComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(TyxAppSwitcherComponent);
    fixture.componentRef.setInput('items', [
      { id: 'central', label: 'TYX Central' },
      { id: 'pauta', label: 'TYX Pauta' },
    ]);
    fixture.componentRef.setInput('current', 'pauta');
    const chosen: TyxApp[] = [];
    fixture.componentInstance.selected.subscribe((id) => chosen.push(id));
    fixture.detectChanges();
    const select: HTMLSelectElement =
      fixture.nativeElement.querySelector('select');
    expect(select.options).toHaveLength(2);
    select.value = 'central';
    select.dispatchEvent(new Event('change'));
    expect(chosen).toEqual(['central']);
  });

  it('ships tokens, fonts and bridge through @detran/ui/styles', () => {
    // jsdom gives import.meta.url a non-file scheme; vitest runs from the package root.
    const root = join(process.cwd(), 'styles');
    const index = readFileSync(join(root, 'index.css'), 'utf8');
    expect(index).toContain("@import './tyx/index.css';");
    const tyx = readFileSync(join(root, 'tyx/index.css'), 'utf8');
    expect(tyx.indexOf('tokens.css')).toBeLessThan(tyx.indexOf('bridge.css'));
    const ui = readFileSync(join(root, 'tyx/ui.css'), 'utf8');
    for (const [, file] of ui.matchAll(/url\(\.\/(fonts\/[\w-]+\.woff2)\)/g)) {
      expect(readFileSync(join(root, 'tyx', file)).byteLength).toBeGreaterThan(
        10_000,
      );
    }
    const css = readFileSync(join(root, 'tyx/tokens.css'), 'utf8');
    expect(css).toContain('--tyx-cor-petroleo: #052E35;');
    expect(css).toContain('--tyx-cor-vinho: #421B22;');
  });
});
