import { Config } from './config.interface';

export interface UrnConfig extends Config {
  name: string;
  baseUrl: string;
  shouldKeepWhiteSpaces?: boolean;
}

export interface CrisRefEntityStyleConfig extends Config {
  icon: string;
  style: string;
}

export interface CrisRefConfig extends Config {
  entityType: string;
  entityStyle: {
    default: CrisRefEntityStyleConfig;
    [entity: string]: CrisRefEntityStyleConfig;
  };
}

export interface CrisLayoutMetadataBoxConfig extends Config {
  defaultMetadataLabelColStyle: string;
  defaultMetadataValueColStyle: string;
}

export interface CrisLayoutCollectionsBoxConfig extends Config {
  defaultCollectionsLabelColStyle: string;
  defaultCollectionsValueColStyle: string;
  isInline: boolean;
  defaultCollectionsRowStyle?: string;
}

export interface CrisLayoutTypeConfig {
  orientation: string;
}

export interface NavbarConfig extends Config {
  showCommunityCollection: boolean;
}

export interface CrisItemPageConfig extends Config {
  [entity: string]: CrisLayoutTypeConfig;
  default: CrisLayoutTypeConfig;
}

export interface CrisRefStyleMetadata extends Config {
  [metadata: string]: string;
  default: string;
}

export interface CrisLayoutConfig extends Config {
  urn: UrnConfig[];
  crisRef: CrisRefConfig[];
  crisRefStyleMetadata: CrisRefStyleMetadata;
  itemPage: CrisItemPageConfig;
  metadataBox: CrisLayoutMetadataBoxConfig;
  collectionsBox: CrisLayoutCollectionsBoxConfig;
}

export interface LayoutConfig extends Config {
  navbar: NavbarConfig;
  /**
   * Path of the repository logo, relative to the UI base URL (e.g. 'assets/images/my-logo.png').
   * Used in the header.
   */
  logo: string;
  /**
   * High resolution version of the repository logo, relative to the UI base URL.
   * Used as fallback image for the og:image and twitter:image meta tags (share previews on
   * social networks, Teams, etc.). Social networks recommend at least 1200x630 px, PNG or JPG (no SVG).
   * When empty, {@link logo} is used. When {@link logo} is customized but this one is left to its
   * default value, {@link logo} is used too and a warning is logged at config build time.
   */
  logoHD?: string;
}

export interface SuggestionConfig extends Config {
  source: string;
  collectionId: string;
}
