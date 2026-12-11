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
      <div className="inline-flex rounded-full bg-muted p-1">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'flex h-9 cursor-pointer items-center rounded-full px-4 text-sm font-semibold text-muted-foreground transition-colors duration-150',
              'has-checked:bg-primary has-checked:font-bold has-checked:text-primary-foreground has-checked:shadow-soft',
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
