import { tokens, type TyxApp } from './tyx-tokens.js';

/** TYX portfolio groups (TYX brand/naming.md). Groups organise the portfolio; they carry no mark. */
export type TyxGroup = 'fiscalizacao' | 'sinistros' | 'habilitacao';

export interface TyxProduct {
  /** Route/product key (TYX ADR 0006): lower case, no accents; first URL path segment. */
  readonly key: TyxApp;
  /** Commercial name; use it on first mention with accents preserved. */
  readonly name: string;
  /** Groups the product belongs to; Central and Portal are transversal to all three. */
  readonly groups: readonly TyxGroup[];
  /** Historical acronym kept in manuals, integrations and code (ADR-0066). */
  readonly legacy: string | null;
  /** detran frontend workspace that carries the product today, when one exists. */
  readonly workspace: string | null;
}

const ALL: readonly TyxGroup[] = ['fiscalizacao', 'sinistros', 'habilitacao'];

/** Product catalogue projected from the TYX kit. Names come from the vendored tokens. */
export const TYX_PRODUCTS: Readonly<Record<TyxApp, TyxProduct>> = {
  campo: {
    key: 'campo',
    // Owner, 2026-12-16 (ADR-0066): TYX Campo is renamed TYX Talão. The vendored TYX kit 0.9.0
    // still says "TYX Campo" and keys the product `campo`; the key follows the kit.
    name: 'TYX Talão',
    groups: ['fiscalizacao'],
    legacy: 'TEAT (aplicativo do agente); TYX Campo',
    workspace: '@detran/teat-mobile',
  },
  pauta: {
    key: 'pauta',
    name: tokens.kit.produtos.pauta.nome,
    groups: ['fiscalizacao'],
    legacy: 'RAIT',
    workspace: '@detran/rait-web',
  },
  clinica: {
    key: 'clinica',
    name: tokens.kit.produtos.clinica.nome,
    groups: ['habilitacao'],
    legacy: 'PEC / PECAM',
    workspace: null,
  },
  portal: {
    key: 'portal',
    name: tokens.kit.produtos.portal.nome,
    groups: ALL,
    legacy: 'Portal do Cidadão',
    workspace: '@detran/portal-web',
  },
  central: {
    key: 'central',
    name: tokens.kit.produtos.central.nome,
    groups: ALL,
    legacy: 'TEAT retaguarda',
    workspace: '@detran/teat-web',
  },
  informe: {
    key: 'informe',
    name: tokens.kit.produtos.informe.nome,
    groups: ['sinistros'],
    legacy: 'BOAT',
    workspace: '@detran/boat-mobile',
  },
  atlas: {
    key: 'atlas',
    name: tokens.kit.produtos.atlas.nome,
    groups: ['sinistros'],
    legacy: 'REAT',
    workspace: null,
  },
};

export const TYX_GROUP_NAMES: Readonly<Record<TyxGroup, string>> = {
  fiscalizacao: 'TYX Fiscalização',
  sinistros: 'TYX Sinistros',
  habilitacao: 'TYX Habilitação',
};
