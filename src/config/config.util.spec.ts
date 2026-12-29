import { environment } from '../environments/environment.production';
import {
  extendEnvironmentWithAppConfig,
  toTrustProxySetting,
} from './config.util';
import { DefaultAppConfig } from './default-app-config';
import { HandleThemeConfig } from './theme.config';

describe('Config Util', () => {
  describe('extendEnvironmentWithAppConfig', () => {
    it('should extend prod environment with app config', () => {
      const appConfig = new DefaultAppConfig();
      expect(appConfig.cache.msToLive.default).toEqual(15 * 60 * 1000); // 15 minute
      expect(appConfig.ui.rateLimiter.windowMs).toEqual(1 * 60 * 1000); // 1 minute
      expect(appConfig.ui.rateLimiter.max).toEqual(500);
      expect(appConfig.ui.useProxies).toEqual(true);

      expect(appConfig.submission.autosave.metadata).toEqual([
        'dc.title',
        'dc.identifier.doi',
        'dc.identifier.pmid',
        'dc.identifier.arxiv',
        'dc.identifier.patentno',
        'dc.identifier.scopus',
        'dc.identifier.isi',
        'dcterms.dateSubmitted',
        'dc.identifier.applicationnumber',
        'dc.type',
        'dc.identifier.issn',
      ]);
      expect(appConfig.submission.duplicateDetection.alwaysShowSection).toEqual(false);

      expect(appConfig.themes.length).toEqual(1);
      expect(appConfig.themes[0].name).toEqual('dspace');

      const msToLive = 1 * 60 * 1000; // 1 minute
      appConfig.cache.msToLive.default = msToLive;

      const rateLimiter = {
        windowMs: 5 * 50 * 1000, // 5 minutes
        max: 1000,
      };
      appConfig.ui.rateLimiter = rateLimiter;

      appConfig.ui.useProxies = false;

      const autoSaveMetadata = [
        'dc.author',
        'dc.title',
      ];

      appConfig.submission.autosave.metadata = autoSaveMetadata;

      const customTheme: HandleThemeConfig = {
        name: 'custom',
        handle: '10673/1233',
      };

      appConfig.themes.push(customTheme);

      extendEnvironmentWithAppConfig(environment, appConfig);

      expect(environment.cache.msToLive.default).toEqual(msToLive);
      expect(environment.ui.rateLimiter.windowMs).toEqual(rateLimiter.windowMs);
      expect(environment.ui.rateLimiter.max).toEqual(rateLimiter.max);
      expect(environment.ui.useProxies).toEqual(false);
      expect(environment.submission.autosave.metadata[0]).toEqual(autoSaveMetadata[0]);
      expect(environment.submission.autosave.metadata[1]).toEqual(autoSaveMetadata[1]);

      expect(environment.themes.length).toEqual(2);
      expect(environment.themes[0].name).toEqual('dspace');
      expect(environment.themes[1].name).toEqual(customTheme.name);
      expect((environment.themes[1] as HandleThemeConfig).handle).toEqual(customTheme.handle);
    });
  });

  describe('toTrustProxySetting', () => {

    beforeEach(() => {
      spyOn(console, 'warn');
    });

    it('should keep a boolean', () => {
      expect(toTrustProxySetting(true)).toBeTrue();
      expect(toTrustProxySetting(false)).toBeFalse();
    });

    it('should keep a number of proxies', () => {
      expect(toTrustProxySetting(2)).toBe(2);
      expect(toTrustProxySetting(0)).toBe(0);
    });

    it('should read a string as a number of proxies or as a boolean', () => {
      expect(toTrustProxySetting('2')).toBe(2);
      expect(toTrustProxySetting(' 3 ')).toBe(3);
      expect(toTrustProxySetting('1')).toBe(1);
      expect(toTrustProxySetting('true')).toBeTrue();
      expect(toTrustProxySetting('FALSE')).toBeFalse();
      expect(console.warn).not.toHaveBeenCalled();
    });

    it('should trust no proxy for an invalid value', () => {
      expect(toTrustProxySetting(-1)).toBeFalse();
      expect(toTrustProxySetting(1.5)).toBeFalse();
      expect(toTrustProxySetting('two')).toBeFalse();
      expect(toTrustProxySetting('10.0.0.0/8')).toBeFalse();
      expect(toTrustProxySetting(undefined)).toBeFalse();
      expect(toTrustProxySetting(null)).toBeFalse();
      expect(console.warn).toHaveBeenCalledTimes(6);
    });
  });
});
