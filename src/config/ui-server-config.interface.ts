import { ServerConfig } from './server-config.interface';

/**
 * Server configuration related to the UI.
 */
export class UIServerConfig extends ServerConfig {

  // rateLimiter is used to limit the amount of requests a user is allowed make in an amount of time, in order to prevent overloading the server
  rateLimiter?: {
    windowMs: number;
    max: number;
  };

  // Trust X-FORWARDED-* headers from proxies: true (every proxy), false (none), or the number of proxies in front
  // of the server (see toTrustProxySetting() in config.util.ts)
  useProxies: boolean | number;

  // Name of the header in which the CDN in front of the server sets the address of the client, e.g.
  // CloudFront-Viewer-Address (AWS CloudFront) or CF-Connecting-IP (Cloudflare). When set, the rate limiter counts
  // the requests per this address, and the header is forwarded to the REST API (proxies.trusted.client_ip_header)
  clientIpHeader?: string;
}
