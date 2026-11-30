import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import {
  cold,
  hot,
} from 'jasmine-marbles';
import {
  Observable,
  of,
} from 'rxjs';
import { AuthorizationDataService } from 'src/app/core/data/feature-authorization/authorization-data.service';
import { getRequestIdFromParams } from 'src/app/core/data/feature-authorization/authorization-utils';
import { mockAuthSiteObject } from 'src/app/core/data/feature-authorization/authorizations.mock';
import { environment } from 'src/environments/environment';

import { AuthorizationDataServiceStub } from '../testing/authorization-service.stub';
import {
  AuthorizationActionTypes,
  GetAuthorizationsAction,
  GetAuthorizationsErrorAction,
  GetAuthorizationsSuccessAction,
} from './authorization.actions';
import { AuthorizationEffects } from './authorization.effects';
import { authorizationReducer } from './authorization.reducer';
import { AuthService } from 'src/app/core/auth/auth.service';


let authorizationEffects: AuthorizationEffects;
let actions: Observable<any>;
let authorizationDataService = new AuthorizationDataServiceStub();
const featureIDs = environment.siteAuthorizationFeaturesConfig;
let authService: any;

describe('AuthorizationEffects success', () => {

  afterEach(() => {
    authorizationEffects = null;
    authorizationDataService = null;
    TestBed.resetTestingModule();
  });

  beforeEach(() => {
    authorizationDataService = new AuthorizationDataServiceStub();
	authService = {waitForAuthenticationReady: () => of(true),};
    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({ authorizationReducer }, {
          runtimeChecks: {
            strictStateImmutability: false,
            strictActionImmutability: false,
          },
        }),
      ],
      providers: [
        { provide: AuthorizationDataService, useValue: authorizationDataService },
		{ provide: AuthService, useValue: authService },
        AuthorizationEffects,
        provideMockActions(() => actions),
      ],
    });

    authorizationEffects = TestBed.inject(AuthorizationEffects);
  });

  describe('getAuthorizations$ when request is successful', () => {
    it('should return a GET_AUTHORIZATION_SUCCESS action in response to a GET_AUTHORIZATION action', (done) => {
      actions = hot('--a-', {
        a: {
          type: AuthorizationActionTypes.GET_AUTHORIZATIONS,
          payload: { uuidList: [mockAuthSiteObject.uuid], type: mockAuthSiteObject.uniqueType, featureIDs: featureIDs, hrefs: [mockAuthSiteObject.self] },
        },
      });

      const requestId = getRequestIdFromParams(mockAuthSiteObject.uniqueType, [mockAuthSiteObject.uuid], featureIDs);

      const expected = cold('--b-', { b: new GetAuthorizationsSuccessAction({}, requestId) });

      expect(authorizationEffects.getAuthorizations$).toBeObservable(expected);
      done();
    });
  });
});
describe('AuthorizationEffects error', () => {
  afterEach(() => {
    authorizationEffects = null;
    authorizationDataService = null;
    TestBed.resetTestingModule();
  });

  beforeEach(() => {
    authorizationDataService = new AuthorizationDataServiceStub(true);
	authService = {waitForAuthenticationReady: () => of(true),};
    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({ authorizationReducer }, {
          runtimeChecks: {
            strictStateImmutability: false,
            strictActionImmutability: false,
          },
        }),
      ],
      providers: [
        { provide: AuthorizationDataService, useValue: authorizationDataService },
		{ provide: AuthService, useValue: authService },
        AuthorizationEffects,
        provideMockActions(() => actions),
      ],
    });

    authorizationEffects = TestBed.inject(AuthorizationEffects);
  });

  describe('getAuthorizations$ when request fails', () => {
    it('should return a new GetAuthorizationsErrorAction', (done) => {
      actions = of(new GetAuthorizationsAction([mockAuthSiteObject.uuid], mockAuthSiteObject.uniqueType, featureIDs, [mockAuthSiteObject.self] ));

      authorizationEffects.getAuthorizations$.subscribe(expected => {
        expect(expected).toEqual(new GetAuthorizationsErrorAction());
        done();
      });
    });
  });

});
