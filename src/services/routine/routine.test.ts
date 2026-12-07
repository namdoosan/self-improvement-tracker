import { describe, expect, it } from 'vitest'
import type { RoutineTemplate } from '@/database/schema'
import {
  itemsForDate,
  moveInOrder,
  nextOpenItem,
  summarizeDay,
  summarizeHabit,
  validateRoutineDraft,
  type RoutineDraft,
} from './routine'
import {
  validateWorkoutDraft,
  draftToWorkoutFields,
  workoutToDraft,
} from './workout'

const template = (overrides: Partial<RoutineTemplate>): RoutineTemplate => ({
  id: 'x',
  mode: 'full',
  title: 'Item',
  description: '',
  category: 'other',
  daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
  enabled: true,
  sortOrder: 0,
  createdAt: '',
  updatedAt: '',
  ...overrides,
})

const MONDAY = '2026-12-07'
const SUNDAY = '2026-12-13'

describe('itemsForDate', () => {
  const templates = [
    template({ id: 'b', sortOrder: 2 }),
    template({ id: 'a', sortOrder: 1 }),
    template({ id: 'work', sortOrder: 3, daysOfWeek: [1, 2, 3, 4, 5] }),
    template({ id: 'off', sortOrder: 4, enabled: false }),
    template({ id: 'min', sortOrder: 0, mode: 'minimum' }),
  ]

  it('returns enabled items for the mode and weekday, in sort order', () => {
    expect(itemsForDate(templates, MONDAY, 'full').map((t) => t.id)).toEqual([
      'a',
      'b',
      'work',
    ])
  })

  it('excludes items not scheduled on that weekday', () => {
    expect(itemsForDate(templates, SUNDAY, 'full').map((t) => t.id)).toEqual([
      'a',
      'b',
    ])
  })

  it('keeps Full and Minimum Mode lists separate', () => {
    expect(itemsForDate(templates, MONDAY, 'minimum').map((t) => t.id)).toEqual(
      ['min'],
    )
  })
})

describe('summarizeDay', () => {
  const items = ['a', 'b', 'c', 'd'].map((id) => template({ id }))

  it('counts statuses and leaves skipped items out of the completion rate', () => {
    const summary = summarizeDay(items, [
      { routineId: 'a', status: 'completed' },
      { routineId: 'b', status: 'skipped' },
      { routineId: 'c', status: 'rescheduled' },
    ])
    expect(summary).toEqual({
      scheduled: 4,
      completed: 1,
      skipped: 1,
      rescheduled: 1,
      open: 1,
      completionRate: 1 / 3,
    })
  })

  it('ignores logs for items not scheduled that day', () => {
    expect(
      summarizeDay(items, [{ routineId: 'zzz', status: 'completed' }])
        .completed,
    ).toBe(0)
  })

  it('has no completion rate when everything was skipped or nothing is scheduled', () => {
    expect(
      summarizeDay(
        [template({ id: 'a' })],
        [{ routineId: 'a', status: 'skipped' }],
      ).completionRate,
    ).toBeNull()
    expect(summarizeDay([], []).completionRate).toBeNull()
  })

  it('finds the next item that is neither completed nor skipped', () => {
    const next = nextOpenItem(items, [
      { routineId: 'a', status: 'completed' },
      { routineId: 'b', status: 'skipped' },
    ])
    expect(next?.id).toBe('c')
  })
})

describe('validateRoutineDraft', () => {
  const valid: RoutineDraft = {
    title: 'Workout',
    description: '',
    category: 'workout',
    daysOfWeek: [1],
    enabled: true,
    mode: 'full',
    startTime: '07:00',
    endTime: '07:15',
    targetMinutes: '15',
  }

  it('accepts a valid draft, with or without times', () => {
    expect(validateRoutineDraft(valid)).toEqual({})
    expect(
      validateRoutineDraft({ ...valid, startTime: '', endTime: '' }),
    ).toEqual({})
  })

  it('rejects empty titles, missing days, and bad durations', () => {
    const errors = validateRoutineDraft({
      ...valid,
      title: '  ',
      daysOfWeek: [],
      targetMinutes: '1.5',
    })
    expect(Object.keys(errors).sort()).toEqual([
      'daysOfWeek',
      'targetMinutes',
      'title',
    ])
  })

  it('requires the end time to be after the start time', () => {
    expect(
      validateRoutineDraft({ ...valid, endTime: '07:00' }).endTime,
    ).toBeDefined()
    expect(
      validateRoutineDraft({ ...valid, startTime: '', endTime: '08:00' })
        .startTime,
    ).toBeDefined()
    expect(
      validateRoutineDraft({ ...valid, startTime: '7:00' }).startTime,
    ).toBeDefined()
  })
})

describe('moveInOrder', () => {
  const list = [
    { id: 'a', sortOrder: 0 },
    { id: 'b', sortOrder: 5 },
    { id: 'c', sortOrder: 9 },
  ]

  it('swaps sort orders with the neighbour', () => {
    expect(moveInOrder(list, 'b', -1)).toEqual([
      { id: 'b', sortOrder: 0 },
      { id: 'a', sortOrder: 5 },
    ])
    expect(moveInOrder(list, 'b', 1)).toEqual([
      { id: 'b', sortOrder: 9 },
      { id: 'c', sortOrder: 5 },
    ])
  })

  it('does nothing at the edges or for unknown ids', () => {
    expect(moveInOrder(list, 'a', -1)).toEqual([])
    expect(moveInOrder(list, 'c', 1)).toEqual([])
    expect(moveInOrder(list, 'zzz', 1)).toEqual([])
  })

  it('still moves items whose sort orders collide', () => {
    const tied = [
      { id: 'a', sortOrder: 1 },
      { id: 'b', sortOrder: 1 },
    ]
    const changes = moveInOrder(tied, 'b', -1)
    expect(changes.find((c) => c.id === 'b')!.sortOrder).toBeLessThan(
      changes.find((c) => c.id === 'a')!.sortOrder,
    )
  })
})

describe('summarizeHabit', () => {
  it('counts done and skipped days within the given dates only', () => {
    const summary = summarizeHabit(
      { id: 'h', targetPerWeek: 5 },
      [
        { habitId: 'h', localDate: '2026-12-07', status: 'done' },
        { habitId: 'h', localDate: '2026-12-08', status: 'skipped' },
        { habitId: 'h', localDate: '2026-11-01', status: 'done' },
        { habitId: 'other', localDate: '2026-12-07', status: 'done' },
      ],
      ['2026-12-07', '2026-12-08', '2026-12-09'],
    )
    expect(summary).toEqual({ done: 1, skipped: 1, days: 3, targetPerWeek: 5 })
  })
})

describe('workout drafts', () => {
  const draft = {
    ...workoutToDraft(undefined, MONDAY),
    exercise: 'Goblet squat',
    sets: '3',
    reps: '10',
    loadKg: '12.5',
  }

  it('accepts a valid draft and converts optional fields', () => {
    expect(validateWorkoutDraft(draft)).toEqual({})
    expect(draftToWorkoutFields(draft)).toEqual({
      localDate: MONDAY,
      exercise: 'Goblet squat',
      sets: 3,
      reps: 10,
      loadKg: 12.5,
      durationMinutes: undefined,
      notes: undefined,
    })
  })

  it('rejects missing names, invalid dates, fractional sets, and negative load', () => {
    const errors = validateWorkoutDraft({
      ...draft,
      exercise: '',
      localDate: '2026-02-30',
      sets: '2.5',
      loadKg: '-1',
    })
    expect(Object.keys(errors).sort()).toEqual([
      'exercise',
      'loadKg',
      'localDate',
      'sets',
    ])
  })
})
