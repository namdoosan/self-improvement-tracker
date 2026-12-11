import { cn } from '@/lib/utils'

export interface MoodOption<T extends string> {
  value: T
  label: string
  emoji: string
}

/** Emoji mood picker (§5.9): radio group, four columns, every emoji paired with its label. */
export function MoodGrid<T extends string>({
  options,
  value,
  onChange,
  name,
  legend,
}: {
  options: MoodOption<T>[]
  value: T | null
  onChange: (value: T) => void
  name: string
  legend: string
}) {
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="grid grid-cols-4 gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'flex min-h-[76px] cursor-pointer flex-col items-center justify-center gap-1 rounded-md border-2 border-transparent bg-muted px-1 py-2 text-[13px] font-bold transition-[border-color,box-shadow,background-color] duration-150',
              'hover:bg-secondary has-checked:border-primary has-checked:bg-card has-checked:shadow-card',
              'has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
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
            <span aria-hidden="true" className="text-[28px] leading-8">
              {option.emoji}
            </span>
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
