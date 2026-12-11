import Dexie from 'dexie'
import { describe, expect, it } from 'vitest'
import { ClariscaDatabase } from './db'

describe('schema migrations', () => {
  it('upgrades a v1 database to the current version without losing records', async () => {
    const name = 'migration-test'
    // A database as Phase 1 created it.
    const v1 = new Dexie(name)
    v1.version(1).stores({
      settings: 'key',
      appMeta: 'key',
      routineTemplates: 'id, mode, sortOrder',
      routineLogs: 'id, localDate, routineId',
      dayModes: 'localDate',
      habitDefinitions: 'id, sortOrder',
      habitLogs: 'id, localDate, habitId',
      workoutLogs: 'id, localDate, createdAt',
    })
    await v1.table('routineLogs').add({
      id: '2026-12-07:r1',
      routineId: 'r1',
      localDate: '2026-12-07',
      status: 'completed',
    })
    await v1
      .table('workoutLogs')
      .add({ id: 'w1', localDate: '2026-12-07', exercise: 'Row' })
    v1.close()

    const current = new ClariscaDatabase(name)
    await current.open()
    expect(current.verno).toBeGreaterThan(1)
    expect(await current.routineLogs.get('2026-12-07:r1')).toMatchObject({
      status: 'completed',
    })
    expect(await current.workoutLogs.get('w1')).toMatchObject({
      exercise: 'Row',
    })
    expect(await current.lessonProgress.count()).toBe(0)
    await current.delete()
  })

  it('upgrades v7 to v8 keeping old mood check-ins and adding the tracker tables', async () => {
    const name = 'migration-test-v7'
    const v7 = new Dexie(name)
    v7.version(7).stores({ moodLogs: 'id, localDate, createdAt' })
    await v7
      .table('moodLogs')
      .add({ id: 'm1', localDate: '2026-12-01', mood: 'great', createdAt: '' })
    v7.close()

    const current = new ClariscaDatabase(name)
    await current.open()
    expect(await current.moodLogs.get('m1')).toMatchObject({ mood: 'great' })
    expect(await current.waterLogs.count()).toBe(0)
    expect(await current.sleepLogs.count()).toBe(0)
    expect(await current.periodLogs.count()).toBe(0)
    await current.delete()
  })
})
