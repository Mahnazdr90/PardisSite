/**
 * What a form's server action answers with. Shared by the actions (on the
 * server) and the forms (in the browser).
 */
export interface FormState {
  /** A message about the whole form. */
  error?: string;
  /** Messages beside particular fields, by field name. */
  fieldErrors?: Partial<Record<string, string>>;
  /** What was typed, put back into the fields. Passwords are never sent back. */
  values?: Record<string, string>;
  /** A confirmation, such as "ذخیره شد". */
  notice?: string;
  /** The current step in a multi-part form, such as password recovery. */
  phase?: 'mobile' | 'code' | 'password' | 'done';
  /** Development-only reset code, used for the local browser notification when SMS is not configured. */
  recoveryCode?: string;
}

export const EMPTY_FORM: FormState = {};
