import { beforeEach, describe, expect, it } from 'vitest'
import { pause, resume } from '@/services/focus/timer'
import { db } from './db'
import * as focus from './repositories/focusRepository'
import * as notes from './repositories/noteRepository'

beforeEach(async () => {
  await db.delete({ disableAutoOpen: false })
})

const MIN = 60_000

describe('focus sessions', () => {
  it('records a finished session once with its exact end time, then clears the timer', async () => {
    const start = new Date(2026, 11, 7, 9, 0).getTime()
    let state = await focus.startFocus(25, '  Write tests ', start)
    state = resume(pause(state, start + 5 * MIN), start + 10 * MIN)
    await focus.saveActiveFocus(state)

    const reopened = (await focus.getActiveFocus())! // e.g. after a browser restart
    const session = await focus.finishFocus(reopened, start + 2 * 60 * MIN)
    await focus.finishFocus(reopened, start + 3 * 60 * MIN) // second tab finishing too

    expect(await db.focusSessions.count()).toBe(1)
    expect(session).toMatchObject({
      status: 'completed',
      durationSeconds: 25 * 60,
      plannedSeconds: 25 * 60,
      taskLabel: 'Write tests',
      localDate: '2026-12-07',
    })
    expect(Date.parse(session.endedAt) - start).toBe(30 * MIN)
    expect(await focus.getActiveFocus()).toBeUndefined()
  })

  it('records an early finish with the focused time so far', async () => {
    const start = new Date(2026, 11, 7, 9, 0).getTime()
    const state = await focus.startFocus(50, undefined, start)
    const session = await focus.finishFocus(state, start + 20 * MIN)
    expect(session).toMatchObject({
      status: 'ended-early',
      durationSeconds: 20 * 60,
    })
  })
})

describe('vault notes', () => {
  it('updates notes and removes cleared optional fields', async () => {
    const id = await notes.createNote({
      kind: 'concept',
      title: 'Closure',
      content: 'x',
      tags: ['js'],
      lessonId: 'l1',
      sourceUrl: 'https://a.test/',
    })
    await notes.updateNote(id, {
      kind: 'concept',
      title: 'Closures',
      content: 'y',
      tags: [],
    })
    const [note] = await notes.listNotes()
    expect(note).toMatchObject({ title: 'Closures', tags: [] })
    expect(note.lessonId).toBeUndefined()
    expect(note.sourceUrl).toBeUndefined()
  })
})
