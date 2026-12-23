import { getClientIpFromHeader } from './client-ip-header';

describe('getClientIpFromHeader', () => {

  it('should read the address and drop the port', () => {
    // CloudFront-Viewer-Address
    expect(getClientIpFromHeader('198.51.100.10:46532')).toBe('198.51.100.10');
    // CF-Connecting-IP, True-Client-IP, Fastly-Client-IP
    expect(getClientIpFromHeader(' 198.51.100.10 ')).toBe('198.51.100.10');
    expect(getClientIpFromHeader('2001:db8::1')).toBe('2001:db8::1');
    expect(getClientIpFromHeader('[2001:db8::1]')).toBe('2001:db8::1');
    expect(getClientIpFromHeader('[2001:db8::1]:46532')).toBe('2001:db8::1');
    expect(getClientIpFromHeader('[::1]:80')).toBe('::1');
  });

  it('should not trust a missing header, a repeated header or a list of addresses', () => {
    expect(getClientIpFromHeader(undefined)).toBeNull();
    expect(getClientIpFromHeader(null)).toBeNull();
    expect(getClientIpFromHeader('')).toBeNull();
    expect(getClientIpFromHeader('  ')).toBeNull();
    expect(getClientIpFromHeader(['198.51.100.10', '203.0.113.1'])).toBeNull();
    // The format of X-Forwarded-For, which the client can write to
    expect(getClientIpFromHeader('203.0.113.1, 198.51.100.10')).toBeNull();
  });

  it('should not trust a value which is not an address with an optional port', () => {
    expect(getClientIpFromHeader('unknown')).toBeNull();
    expect(getClientIpFromHeader('localhost:80')).toBeNull();
    expect(getClientIpFromHeader('198.51.100.10:')).toBeNull();
    expect(getClientIpFromHeader('198.51.100.10:99999')).toBeNull();
    expect(getClientIpFromHeader('198.51.100.10:80a')).toBeNull();
    expect(getClientIpFromHeader('198.51.100.10:80:90')).toBeNull();
    expect(getClientIpFromHeader('256.1.1.1')).toBeNull();
    expect(getClientIpFromHeader('01.2.3.4')).toBeNull();
    expect(getClientIpFromHeader('1.2.3')).toBeNull();
    expect(getClientIpFromHeader('[2001:db8::1')).toBeNull();
    expect(getClientIpFromHeader('[2001:db8::1]x')).toBeNull();
    expect(getClientIpFromHeader('[198.51.100.10]:80')).toBeNull();
    expect(getClientIpFromHeader('[example.org]:80')).toBeNull();
    expect(getClientIpFromHeader('2001:db8::zz')).toBeNull();
    expect(getClientIpFromHeader('::::')).toBeNull();
  });
});
