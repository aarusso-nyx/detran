import { importProvidersFrom, makeEnvironmentProviders } from '@angular/core';
import type { EnvironmentProviders, Provider } from '@angular/core';
import { provideStynxDefaults } from '@stynx-nyx/angular';
import type {
  StynxAngularConfig,
  StynxTenancyConfig,
} from '@stynx-nyx/angular';
import { provideStynxAuth } from '@stynx-nyx/angular-auth';
import type { StynxAngularAuthModuleOptions } from '@stynx-nyx/angular-auth';
import { StynxI18nModule } from '@stynx-nyx/angular-i18n';
import type { StynxI18nModuleOptions } from '@stynx-nyx/angular-i18n';
import authCatalog from '@stynx-nyx/angular-auth/catalogs/pt-BR.json';
import localeCatalog from '@stynx-nyx/angular-i18n/catalogs/pt-BR.json';
import tenancyCatalog from '@stynx-nyx/angular-tenancy/catalogs/pt-BR.json';
import uiCatalog from '@stynx-nyx/angular-ui/catalogs/pt-BR.json';

export interface DetranAuthenticatedAppConfig {
  angular: StynxAngularConfig;
  oidc: StynxAngularAuthModuleOptions;
  tenancy?: StynxTenancyConfig;
  i18n?: Partial<StynxI18nModuleOptions>;
}

/**
 * Texts the STYNX components translate by key (pagination, confirm dialog, session
 * pages). STYNX ships them per package and leaves merging them to the app; without
 * this the screen shows the key itself.
 */
const PT_BR_PLATFORM_CATALOG: Record<string, string> = {
  ...authCatalog,
  ...localeCatalog,
  ...tenancyCatalog,
  ...uiCatalog,
  // STYNX 3.2.0 ships these two without accents.
  'ui.pagination.next': 'Próxima',
  'ui.pagination.pageStatus': 'Página {page} / {count}',
  'detran.loading': 'Carregando…',
};

/**
 * Standard authenticated bootstrap for DETRAN apps. It composes STYNX core,
 * OIDC/session exchange, tenant resolution, and pt-BR-first i18n in one place.
 */
export function provideDetranAuthenticatedApp(
  config: DetranAuthenticatedAppConfig,
): EnvironmentProviders {
  const loadAppCatalog = config.i18n?.loadCatalog;
  const i18n: StynxI18nModuleOptions = {
    defaultLocale: 'pt-BR',
    supportedLocales: ['pt-BR'],
    ...config.i18n,
    loadCatalog: async (locale) => ({
      ...PT_BR_PLATFORM_CATALOG,
      ...(await loadAppCatalog?.(locale)),
    }),
  };
  const providers: Array<Provider | EnvironmentProviders> = [
    provideStynxDefaults({
      angular: config.angular,
      tenancy: config.tenancy,
      auth: provideStynxAuth(config.oidc),
      i18n: importProvidersFrom(StynxI18nModule.forRoot(i18n)),
    }),
  ];
  return makeEnvironmentProviders(providers);
}
