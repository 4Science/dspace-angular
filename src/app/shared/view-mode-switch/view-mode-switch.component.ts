import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

import { environment } from '../../../environments/environment';
import { SearchService } from '../../core/shared/search/search.service';
import { ViewMode } from '../../core/shared/view-mode.model';
import { BtnDisabledDirective } from '../btn-disabled.directive';
import {
  isEmpty,
  isNotEmpty,
} from '../empty.util';
import { BrowserOnlyPipe } from '../utils/browser-only.pipe';

/**
 * Component to switch between list and grid views.
 *
 * It only reflects the active view mode and reports the one the user picks through
 * {@link changeViewMode}. Applying it (updating the `view` query parameter, along with the page size
 * configured for that view mode) is the responsibility of the parent search component, so a view
 * mode change results in a single navigation.
 */
@Component({
  selector: 'ds-view-mode-switch',
  styleUrls: ['./view-mode-switch.component.scss'],
  templateUrl: './view-mode-switch.component.html',
  imports: [
    BrowserOnlyPipe,
    BtnDisabledDirective,
    TranslateModule,
  ],
})
export class ViewModeSwitchComponent implements OnInit, OnDestroy {

  /**
   * List of available view mode
   */
  @Input() viewModeList: ViewMode[];

  /**
   * The initial view mode used to render the results, based on the preferred display view configuration.
   */
  @Input() initViewMode: ViewMode = ViewMode.ListElement;

  /**
   * Whether the view mode buttons are disabled (e.g. while the search results are being retrieved)
   */
  @Input() disabled = false;

  /**
   * The current view mode
   */
  currentMode: ViewMode = ViewMode.ListElement;

  /**
   * All available view modes
   */
  viewModeEnum = ViewMode;

  /**
   * Subscription to unsubscribe OnDestroy
   * @private
   */
  private sub: Subscription;

  /**
   * Emits event when the user select a new view mode
   */
  @Output() changeViewMode: EventEmitter<ViewMode> = new EventEmitter<ViewMode>();

  constructor(private searchService: SearchService) {
  }

  /**
   * Initialize the instance variables
   */
  ngOnInit(): void {
    if (isEmpty(this.viewModeList)) {
      this.viewModeList = [ViewMode.ListElement, ViewMode.GridElement];
      if (environment.geospatialMapViewer.enableSearchViewMode) {
        this.viewModeList.push(ViewMode.GeospatialMap);
      }
    }

    this.sub = this.searchService.getViewMode(this.initViewMode).pipe(
      filter((viewMode: ViewMode) => isNotEmpty(viewMode)),
    ).subscribe((viewMode: ViewMode) => {
      this.currentMode = viewMode;
    });
  }

  /**
   * Report the view mode the user picked, unless it is already the active one
   * @param viewMode The new view mode
   */
  switchViewTo(viewMode: ViewMode) {
    if (this.disabled || viewMode === this.currentMode) {
      return;
    }
    this.changeViewMode.emit(viewMode);
  }

  ngOnDestroy() {
    if (this.sub !== undefined) {
      this.sub.unsubscribe();
    }
  }

  /**
   * Whether or not to show a certain view mode
   * @param viewMode The view mode to check for
   */
  isToShow(viewMode: ViewMode) {
    return this.viewModeList && this.viewModeList.includes(viewMode);
  }

}
