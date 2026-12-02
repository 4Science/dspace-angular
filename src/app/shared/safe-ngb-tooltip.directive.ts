import { Directive } from '@angular/core';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';

/**
 * Drop-in replacement for {@link NgbTooltip} that never shows a tooltip once its host element has
 * been destroyed.
 *
 * `@ng-bootstrap` 15 schedules the delayed opening of a tooltip (`[openDelay]`) with a plain
 * `setTimeout`, but the cleanup function it registers only removes the DOM event listeners: the
 * pending timer is never cleared. When the host element is destroyed while that timer is still
 * pending - e.g. clicking a vocabulary entry closes the tree view modal within the open delay -
 * the timer still fires and calls `open()` on the destroyed directive. With `container="body"` the
 * tooltip is appended to `<body>`, outside of the destroyed view, and nothing is left to close it
 * again, so it stays on the page forever (positioned in the top left corner, since its positioning
 * target is no longer in the DOM).
 *
 * Upstream fixed this in `@ng-bootstrap` 19.0.0 by clearing the pending timer on cleanup; this
 * directive backports the same behaviour by making `open()` a no-op after destruction.
 *
 * It intentionally reuses the `[ngbTooltip]` selector and `ngbTooltip` export name so that
 * templates do not have to change. Import this directive *instead of* {@link NgbTooltip} in a
 * component: importing both would match the same elements twice and render two tooltips.
 *
 * @see https://github.com/ng-bootstrap/ng-bootstrap/issues/4657
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: '[ngbTooltip]',
  exportAs: 'ngbTooltip',
})
export class SafeNgbTooltipDirective extends NgbTooltip {

  /**
   * Whether the host element of this directive has already been destroyed.
   */
  private isDestroyed = false;

  /**
   * Open the tooltip, unless the directive has already been destroyed. Guarding here also covers
   * openings triggered by an opening delay that was scheduled before the destruction.
   */
  override open(context?: any): void {
    if (this.isDestroyed) {
      return;
    }
    super.open(context);
  }

  override ngOnDestroy(): void {
    this.isDestroyed = true;
    super.ngOnDestroy();
  }

}
