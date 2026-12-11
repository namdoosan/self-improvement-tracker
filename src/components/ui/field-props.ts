export const inputClass =
  'w-full rounded-md border border-input bg-card px-3.5 text-[15px] shadow-soft placeholder:text-muted-foreground aria-invalid:border-destructive disabled:opacity-50'

/** ARIA wiring for an input rendered inside <Field>. */
export function fieldProps(id: string, error?: string, hint?: string) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean)
    .join(' ')
  return {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy || undefined,
  }
}
