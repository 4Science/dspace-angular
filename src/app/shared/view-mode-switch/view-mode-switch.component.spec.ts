import {
  ChangeDetectionStrategy,
  DebugElement,
} from '@angular/core';
import {
  ComponentFixture,
  fakeAsync,
  TestBed,
  tick,
  waitForAsync,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  TranslateLoader,
  TranslateModule,
} from '@ngx-translate/core';

import { SearchService } from '../../core/shared/search/search.service';
import { ViewMode } from '../../core/shared/view-mode.model';
import { TranslateLoaderMock } from '../mocks/translate-loader.mock';
import { SearchServiceStub } from '../testing/search-service.stub';
import { ViewModeSwitchComponent } from './view-mode-switch.component';

describe('ViewModeSwitchComponent', () => {
  let comp: ViewModeSwitchComponent;
  let fixture: ComponentFixture<ViewModeSwitchComponent>;
  const searchService = new SearchServiceStub();
  let listButton: HTMLElement;
  let gridButton: HTMLElement;
  let detailButton: HTMLElement;

  /**
   * Simulate the route change that a view mode switch results in
   */
  const activateViewMode = (viewMode: ViewMode) => searchService.setViewMode(viewMode);

  beforeEach(waitForAsync(() => {
    void TestBed.configureTestingModule({
      imports: [
        TranslateModule.forRoot({
          loader: {
            provide: TranslateLoader,
            useClass: TranslateLoaderMock,
          },
        }),
        ViewModeSwitchComponent,
      ],
      providers: [
        { provide: SearchService, useValue: searchService },
      ],
    }).overrideComponent(ViewModeSwitchComponent, {
      set: { changeDetection: ChangeDetectionStrategy.Default },
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewModeSwitchComponent);
    comp = fixture.componentInstance; // ViewModeSwitchComponent test instance
    spyOn(comp.changeViewMode, 'emit');
  });

  describe('with the list and grid view modes', () => {
    beforeEach(fakeAsync(() => {
      comp.viewModeList = [ViewMode.ListElement, ViewMode.GridElement];
      activateViewMode(ViewMode.ListElement);
      tick();
      fixture.detectChanges();
      const debugElements: DebugElement[] = fixture.debugElement.queryAll(By.css('button'));
      listButton = debugElements[0].nativeElement;
      gridButton = debugElements[1].nativeElement;
    }));

    it('should mark the button of the active view mode', () => {
      expect(comp.currentMode).toBe(ViewMode.ListElement);
      expect(listButton.classList).toContain('active');
      expect(gridButton.classList).not.toContain('active');
    });

    it('should report the view mode of the clicked button', fakeAsync(() => {
      gridButton.click();
      tick();
      expect(comp.changeViewMode.emit).toHaveBeenCalledOnceWith(ViewMode.GridElement);
    }));

    it('should not report the view mode that is already active', fakeAsync(() => {
      listButton.click();
      tick();
      expect(comp.changeViewMode.emit).not.toHaveBeenCalled();
    }));

    it('should follow the active view mode of the route', fakeAsync(() => {
      activateViewMode(ViewMode.GridElement);
      tick();
      fixture.detectChanges();
      expect(comp.currentMode).toBe(ViewMode.GridElement);
      expect(listButton.classList).not.toContain('active');
      expect(gridButton.classList).toContain('active');
    }));
  });

  describe('with the list and detailed view modes', () => {
    beforeEach(fakeAsync(() => {
      comp.viewModeList = [ViewMode.ListElement, ViewMode.DetailedListElement];
      activateViewMode(ViewMode.ListElement);
      tick();
      fixture.detectChanges();
      const debugElements: DebugElement[] = fixture.debugElement.queryAll(By.css('button'));
      listButton = debugElements[0].nativeElement;
      detailButton = debugElements[1].nativeElement;
    }));

    it('should report the detailed view mode when its button is clicked', fakeAsync(() => {
      detailButton.click();
      tick();
      expect(comp.changeViewMode.emit).toHaveBeenCalledOnceWith(ViewMode.DetailedListElement);
    }));

    it('should follow the active view mode of the route', fakeAsync(() => {
      activateViewMode(ViewMode.DetailedListElement);
      tick();
      fixture.detectChanges();
      expect(comp.currentMode).toBe(ViewMode.DetailedListElement);
      expect(listButton.classList).not.toContain('active');
      expect(detailButton.classList).toContain('active');
    }));
  });

  describe('when disabled', () => {
    let buttons: HTMLElement[];

    beforeEach(fakeAsync(() => {
      comp.viewModeList = [ViewMode.ListElement, ViewMode.GridElement];
      activateViewMode(ViewMode.ListElement);
      comp.disabled = true;
      tick();
      fixture.detectChanges();
      buttons = fixture.debugElement.queryAll(By.css('button')).map((de: DebugElement) => de.nativeElement);
    }));

    it('should mark every button as disabled', () => {
      expect(buttons.length).toBe(2);
      buttons.forEach((button: HTMLElement) => {
        expect(button.classList).toContain('disabled');
        expect(button.getAttribute('aria-disabled')).toBe('true');
      });
    });

    it('should not report a view mode when a button is clicked', fakeAsync(() => {
      buttons[1].click();
      tick();
      expect(comp.changeViewMode.emit).not.toHaveBeenCalled();
      expect(comp.currentMode).toBe(ViewMode.ListElement);
    }));

    it('should report a view mode again once re-enabled', fakeAsync(() => {
      comp.disabled = false;
      fixture.detectChanges();
      buttons.forEach((button: HTMLElement) => {
        expect(button.classList).not.toContain('disabled');
        expect(button.getAttribute('aria-disabled')).toBe('false');
      });

      buttons[1].click();
      tick();
      expect(comp.changeViewMode.emit).toHaveBeenCalledOnceWith(ViewMode.GridElement);
    }));
  });

});
