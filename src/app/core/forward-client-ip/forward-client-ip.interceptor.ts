import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import {
  Inject,
  Injectable,
} from '@angular/core';
import { Observable } from 'rxjs';

import {
  APP_CONFIG,
  AppConfig,
} from '../../../config/app-config.interface';
import { REQUEST } from '../../../express.tokens';

@Injectable({ providedIn: 'root' })
/**
 * Http Interceptor intercepting Http Requests, adding the client's IP to their X-Forwarded-For header, and the header
 * in which the CDN sets the client's IP (ui.clientIpHeader), if any
 */
export class ForwardClientIpInterceptor implements HttpInterceptor {
  constructor(
    @Inject(REQUEST) protected req: any,
    @Inject(APP_CONFIG) protected appConfig: AppConfig,
  ) {
  }

  /**
   * Intercept http requests and add the client's IP to the X-Forwarded-For header
   * @param httpRequest
   * @param next
   */
  intercept(httpRequest: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // The header is forwarded as it is (not just the client address): the REST API resolves the client address
    // from it, counting the proxies in front of it (proxies.trusted.hops), so it needs every entry
    const clientIp = this.req.get('x-forwarded-for') || this.req.socket?.remoteAddress;
    const headers = { 'X-Forwarded-For': clientIp };

    // The header in which the CDN sets the address of the client, when the REST API reads it (see
    // proxies.trusted.client_ip_header): forwarded as it is, as the SSR is not behind the CDN for this call
    const clientIpHeader = this.appConfig.ui?.clientIpHeader;
    if (clientIpHeader) {
      const clientIpHeaderValue = this.req.get(clientIpHeader);
      if (clientIpHeaderValue) {
        headers[clientIpHeader] = clientIpHeaderValue;
      }
    }

    // if the request has a user-agent retain it
    const userAgent = this.req.get('user-agent');
    if (userAgent) {
      headers['User-Agent'] = userAgent;
    }

    return next.handle(httpRequest.clone({ setHeaders: headers }));
  }
}
