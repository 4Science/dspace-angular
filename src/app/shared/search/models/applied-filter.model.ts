import { autoserialize } from 'cerialize';

export class AppliedFilter {

  @autoserialize
    filter: string;

  @autoserialize
    operator: string;

  @autoserialize
    value: string;

  @autoserialize
    label: string;

  /**
   * The number of results for this value, taken from the matching facet value (not part of the REST response)
   */
  count?: number;

}
