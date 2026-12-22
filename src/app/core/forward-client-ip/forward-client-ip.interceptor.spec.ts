import {
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { APP_CONFIG } from '../../../config/app-config.interface';
import { REQUEST } from '../../../express.tokens';
import { DspaceRestService } from '../dspace-rest/dspace-rest.service';
import { ForwardClientIpInterceptor } from './forward-client-ip.interceptor';

describe('ForwardClientIpInterceptor', () => {
  let service: DspaceRestService;
  let httpMock: HttpTestingController;
  let requestUrl;
  let clientIp;
  let request;
  let appConfig;

  beforeEach(() => {
    requestUrl = 'test-url';
    clientIp = '1.2.3.4';
    request = { get: () => undefined, socket: { remoteAddress: clientIp } };
    appConfig = { ui: {} };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        DspaceRestService,
        {
          provide: HTTP_INTERCEPTORS,
          useClass: ForwardClientIpInterceptor,
          multi: true,
        },
        { provide: REQUEST, useValue: request },
        { provide: APP_CONFIG, useValue: appConfig },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(DspaceRestService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should add an X-Forwarded-For header matching the client\'s IP', () => {
    service.get(requestUrl).subscribe((response) => {
      expect(response).toBeTruthy();
    });

    const httpRequest = httpMock.expectOne(requestUrl);
    expect(httpRequest.request.headers.get('X-Forwarded-For')).toEqual(clientIp);
  });

  it('should forward the whole X-Forwarded-For header it received', () => {
    // The REST API counts the proxies from the right of the header, so every entry must be forwarded
    const forwardedFor = '203.0.113.1, 198.51.100.7, 130.176.0.1';
    request.get = (name: string) => name === 'x-forwarded-for' ? forwardedFor : undefined;

    service.get(requestUrl).subscribe();

    const httpRequest = httpMock.expectOne(requestUrl);
    expect(httpRequest.request.headers.get('X-Forwarded-For')).toEqual(forwardedFor);
  });

  it('should not forward any other header from the CDN by default', () => {
    request.get = (name: string) => name === 'cloudfront-viewer-address' ? '198.51.100.7:46532' : undefined;

    service.get(requestUrl).subscribe();

    const httpRequest = httpMock.expectOne(requestUrl);
    expect(httpRequest.request.headers.has('CloudFront-Viewer-Address')).toBeFalse();
  });

  describe('when the CDN sets the address of the client in a header', () => {
    beforeEach(() => {
      appConfig.ui.clientIpHeader = 'CloudFront-Viewer-Address';
    });

    it('should forward the header it received, as it is', () => {
      request.get = (name: string) => name === 'CloudFront-Viewer-Address' ? '198.51.100.7:46532' : undefined;

      service.get(requestUrl).subscribe();

      const httpRequest = httpMock.expectOne(requestUrl);
      expect(httpRequest.request.headers.get('CloudFront-Viewer-Address')).toEqual('198.51.100.7:46532');
    });

    it('should not add the header when it was not received', () => {
      service.get(requestUrl).subscribe();

      const httpRequest = httpMock.expectOne(requestUrl);
      expect(httpRequest.request.headers.has('CloudFront-Viewer-Address')).toBeFalse();
      expect(httpRequest.request.headers.get('X-Forwarded-For')).toEqual(clientIp);
    });
  });
});
