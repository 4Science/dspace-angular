import { all } from 'deepmerge';

import { hasNoValue } from '../app/shared/empty.util';
import { BASE_THEME_NAME } from '../app/shared/theme-support/theme.constants';
import { environment } from '../environments/environment';
import { AppConfig } from './app-config.interface';
import {
  NamedThemeConfig,
  ThemeConfig,
} from './theme.config';

/**
 * Extend Angular environment with app config.
 *
 * @param env       environment object
 * @param appConfig app config
 */
const extendEnvironmentWithAppConfig = (env: any, appConfig: AppConfig): void => {
  mergeConfig(env, appConfig);
  console.log(`Environment extended with app config`);
};

/**
 * Merge one config into another.
 *
 * @param destinationConfig destination config
 * @param sourceConfig      source config
 */
const mergeConfig = (destinationConfig: any, sourceConfig: AppConfig): void => {
  const mergeOptions = {
    arrayMerge: (destinationArray, sourceArray, options) => sourceArray,
  };
  Object.assign(destinationConfig, all([
    destinationConfig,
    sourceConfig,
  ], mergeOptions));
};

/**
 * Get default theme config from environment.
 *
 * @returns default theme config
 */
const getDefaultThemeConfig = (): ThemeConfig => {
  return environment.themes.find((themeConfig: any) =>
    hasNoValue(themeConfig.regex) &&
    hasNoValue(themeConfig.handle) &&
    hasNoValue(themeConfig.uuid),
  ) ?? {
    name: BASE_THEME_NAME,
  } as NamedThemeConfig;
};

/**
 * Convert the "ui.useProxies" setting to the value of the Express "trust proxy" setting.
 * See https://expressjs.com/en/guide/behind-proxies.html
 *
 * - A number is the number of proxies in front of the server (e.g. 2 for CloudFront and a load balancer): the client
 *   address is then the entry the outermost proxy appended to X-Forwarded-For, and the entries the client wrote
 *   itself are ignored. This is the setting to use behind proxies which append to the header.
 * - true trusts every proxy: the left-most X-Forwarded-For entry, which any client can choose, is the client
 *   address. This is the default, for compatibility.
 * - false trusts no proxy: the X-Forwarded-* headers are ignored.
 *
 * A string (e.g. from an environment variable) is read as a number of proxies, or as "true" / "false". An invalid
 * value trusts no proxy, so that a mistake does not let clients choose their address.
 *
 * @param useProxies the "ui.useProxies" setting
 * @returns the "trust proxy" setting: a boolean, or a number of proxies
 */
const toTrustProxySetting = (useProxies: unknown): boolean | number => {
  if (typeof useProxies === 'boolean') {
    return useProxies;
  }
  if (typeof useProxies === 'number' && Number.isInteger(useProxies) && useProxies >= 0) {
    return useProxies;
  }
  if (typeof useProxies === 'string') {
    const value = useProxies.trim().toLowerCase();
    if (value === 'true' || value === 'false') {
      return value === 'true';
    }
    if (/^\d+$/.test(value)) {
      return Number(value);
    }
  }
  console.warn(`Invalid ui.useProxies value ${JSON.stringify(useProxies)}: expected true, false or a number of `
    + 'proxies. No proxy is trusted.');
  return false;
};

export {
  extendEnvironmentWithAppConfig,
  getDefaultThemeConfig,
  mergeConfig,
  toTrustProxySetting,
};
