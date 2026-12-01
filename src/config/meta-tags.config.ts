/**
 * Interface configuration for meta tag fallbacks information
 */

export interface MetaTagsConfig {
  /**
   * @deprecated use layout.logoHD instead. Still honoured (when layout.logoHD is not customized)
   * for backward compatibility with existing configurations; at config build time it is always
   * aligned to the resolved share logo, so custom code still reading it keeps working.
   */
  defaultLogo?: string,
  defaultDescription: string
}
