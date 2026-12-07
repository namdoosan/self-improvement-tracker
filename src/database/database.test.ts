import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import { ensureSeeded } from './seed'
import * as routine from './repositories/routineRepository'
import * as habits from './repositories/habitRepository'
import * as workouts from './repositories/workoutRepository'

beforeEach(async () => {
  await db.delete({ disableAutoOpen: false })
})

describe('seeding', () => {
  it('seeds the default Full and Minimum routine and habits once', async () => {
    await ensureSeeded()
    const templates = await routine.listTemplates()
    expect(templates.filter((t) => t.mode === 'full')).toHaveLength(8)
    expect(templates.filter((t) => t.mode === 'minimum')).toHaveLength(4)
    expect(await habits.listHabits()).toHaveLength(3)
  })

  it('never overwrites or restores user changes on later launches', async () => {
    await ensureSeeded()
    await routine.updateTemplate('default-full-workout', {
      title: 'Evening run',
    })
    await routine.deleteTemplate('default-full-break')
    await habits.deleteHabit('default-habit-reading')

    await ensureSeeded()
    await ensureSeeded()

    const templates = await routine.listTemplates()
    expect(templates.find((t) => t.id === 'default-full-workout')?.title).toBe(
      'Evening run',
    )
    expect(templates.find((t) => t.id === 'default-full-break')).toBeUndefined()
    expect(await habits.listHabits()).toHaveLength(2)
  })

  it('is safe when two launches seed concurrently', async () => {
    await Promise.all([ensureSeeded(), ensureSeeded()])
    expect(await routine.listTemplates()).toHaveLength(12)
  })
})

describe('routine logs', () => {
  it('keeps one log per item per day however often the status changes', async () => {
    await routine.setRoutineStatus('r1', '2026-12-07', 'completed')
    await routine.setRoutineStatus('r1', '2026-12-07', 'completed')
    await routine.setRoutineStatus('r1', '2026-12-07', 'rescheduled', '21:00')
    await routine.setRoutineStatus('r1', '2026-12-08', 'skipped')

    const logs = await routine.listLogsBetween('2026-12-07', '2026-12-08')
    expect(logs).toHaveLength(2)
    const monday = logs.find((l) => l.localDate === '2026-12-07')!
    expect(monday).toMatchObject({
      status: 'rescheduled',
      rescheduledTo: '21:00',
      completedAt: undefined,
    })
  })

  it('removes the history of a deleted routine item in the same transaction', async () => {
    const id = await routine.createTemplate({
      mode: 'full',
      title: 'Walk',
      description: '',
      category: 'workout',
      daysOfWeek: [1],
      enabled: true,
    })
    await routine.setRoutineStatus(id, '2026-12-07', 'completed')
    await routine.deleteTemplate(id)
    expect(
      await routine.listLogsBetween('2026-01-01', '2027-01-01'),
    ).toHaveLength(0)
  })

  it('appends new items after existing ones', async () => {
    await ensureSeeded()
    const id = await routine.createTemplate({
      mode: 'minimum',
      title: 'Stretch',
      description: '',
      category: 'workout',
      daysOfWeek: [1],
      enabled: true,
    })
    const templates = await routine.listTemplates()
    expect(templates.at(-1)?.id).toBe(id)
  })

  it('defaults a day to Full Mode and remembers a Minimum Mode choice', async () => {
    expect(await routine.getDayMode('2026-12-07')).toBe('full')
    await routine.setDayMode('2026-12-07', 'minimum')
    expect(await routine.getDayMode('2026-12-07')).toBe('minimum')
    expect(await routine.getDayMode('2026-12-08')).toBe('full')
  })
})

describe('workouts', () => {
  it('creates, edits (clearing optional fields), lists newest first, and deletes', async () => {
    const a = await workouts.createWorkout({
      localDate: '2026-12-01',
      exercise: 'Squat',
      sets: 3,
      reps: 8,
      loadKg: 40,
    })
    await workouts.createWorkout({ localDate: '2026-12-07', exercise: 'Row' })
    await workouts.updateWorkout(a, {
      localDate: '2026-12-01',
      exercise: 'Front squat',
      sets: 3,
    })

    const { items, total } = await workouts.listRecentWorkouts(10)
    expect(total).toBe(2)
    expect(items.map((w) => w.exercise)).toEqual(['Row', 'Front squat'])
    expect(items[1].loadKg).toBeUndefined()

    await workouts.deleteWorkout(a)
    expect((await workouts.listRecentWorkouts(10)).total).toBe(1)
  })
})
