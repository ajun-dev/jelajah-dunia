/**
 * Normalized RFC 9457 Problem Details object produced at infrastructure boundaries.
 * Reference: https://www.rfc-editor.org/rfc/rfc9457
 */
export interface ProblemDetails {
  readonly type: string;
  readonly title: string;
  readonly status: number;
  readonly detail: string;
  readonly instance?: string;
}
