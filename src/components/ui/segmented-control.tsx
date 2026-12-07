import { cn } from '@/lib/utils'

interface SegmentedControlProps<T extends string> {
  label: string
  name: string
  value: T
  options: Array<{ value: T; label: string }>
  onChange: (value: T) => void
  className?: string
}

/** Radio group styled as a segmented switch; arrow keys move between options. */
export function SegmentedControl<T extends string>({
  label,
  name,
  value,
  options,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  return (
    <fieldset className={className}>
      <legend className="sr-only">{label}</legend>
      <div className="inline-flex rounded-lg border border-border bg-muted p-1">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'flex h-9 cursor-pointer items-center rounded-md px-3 text-sm text-muted-foreground transition-colors',
              'has-checked:bg-card has-checked:font-semibold has-checked:text-foreground has-checked:shadow-xs',
              'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
