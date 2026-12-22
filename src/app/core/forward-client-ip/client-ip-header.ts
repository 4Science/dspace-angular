const IPV4 = /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

const isIPv4 = (value: string): boolean => IPV4.test(value);

const isIPv6 = (value: string): boolean => {
  // The URL parser validates the address of an IPv6 literal, once only its characters are allowed
  if (!/^[0-9a-fA-F:.]+$/.test(value) || value.split(':').length < 3) {
    return false;
  }
  try {
    return new URL(`http://[${value}]/`).hostname !== '';
  } catch {
    return false;
  }
};

const isValidPort = (value: string): boolean => /^[0-9]{1,5}$/.test(value) && Number(value) <= 65535;

/**
 * Get the client address from a header which a CDN sets to the address of the viewer, e.g. CloudFront-Viewer-Address
 * (AWS CloudFront), CF-Connecting-IP (Cloudflare), True-Client-IP (Akamai) or Fastly-Client-IP (Fastly).
 *
 * Unlike X-Forwarded-For, which the client can write to, such a header holds a single address, which the CDN sets
 * from the connection of the viewer and replaces when the viewer sends the same header. The value is an IP address,
 * optionally followed by the source port: 198.51.100.10, 198.51.100.10:46532, 2001:db8::1, [2001:db8::1] or
 * [2001:db8::1]:46532. The same forms as the REST API reads, see "proxies.trusted.client_ip_header".
 *
 * @param value the value of the header: undefined when it is missing, an array when it was sent more than once
 * @returns the IP address, without the port, or null when it is missing or cannot be trusted
 */
export const getClientIpFromHeader = (value: string | string[] | undefined | null): string | null => {
  if (typeof value !== 'string') {
    return null;
  }
  const header = value.trim();
  if (header === '' || header.includes(',')) {
    return null;
  }
  let address: string;
  let port: string | null = null;
  if (header.startsWith('[')) {
    // Bracketed IPv6 address, with an optional port
    const end = header.indexOf(']');
    if (end < 0) {
      return null;
    }
    address = header.substring(1, end);
    const rest = header.substring(end + 1);
    if (rest !== '') {
      if (!rest.startsWith(':')) {
        return null;
      }
      port = rest.substring(1);
    }
    if (!isIPv6(address)) {
      return null;
    }
  } else if (header.split(':').length === 2) {
    // IPv4 address with a port
    [address, port] = header.split(':');
    if (!isIPv4(address)) {
      return null;
    }
  } else {
    // IPv4 address, or IPv6 address without a port
    address = header;
    if (!isIPv4(address) && !isIPv6(address)) {
      return null;
    }
  }
  return port !== null && !isValidPort(port) ? null : address;
};
