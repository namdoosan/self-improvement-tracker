import { beforeEach, describe, expect, it } from 'vitest'
import { techTopics } from '@/content/tech/topics'
import { db } from './db'
import {
  deleteStudyLog,
  isValidHours,
  loadTechState,
  logStudy,
  setTopicDone,
} from './repositories/techRepository'
import { totalXp } from './repositories/xpRepository'

beforeEach(async () => {
  await db.delete({ disableAutoOpen: false })
})

const today = '2026-12-08'

describe('Tech Academy topics', () => {
  it('have unique IDs and search terms', () => {
    expect(new Set(techTopics.map((t) => t.id)).size).toBe(techTopics.length)
    for (const topic of techTopics)
      expect(topic.searchTerms.length, topic.id).toBeGreaterThan(0)
  })

  it('logs hours, starts the topic, and totals per topic', async () => {
    await logStudy('typescript', 1.5, '2026-12-07')
    await logStudy('typescript', 2, today)
    const state = await loadTechState()
    expect(state.hoursByTopic.get('typescript')).toBe(3.5)
    expect(state.progress.get('typescript')?.status).toBe('in-progress')
    expect(state.logsByTopic.get('typescript')?.[0].localDate).toBe(today)

    await deleteStudyLog(state.logs[0].id)
    expect((await loadTechState()).hoursByTopic.get('typescript')).toBe(1.5)
  })

  it('rejects implausible hours', async () => {
    expect(isValidHours(0)).toBe(false)
    expect(isValidHours(30)).toBe(false)
    expect(isValidHours(Number.NaN)).toBe(false)
    await expect(logStudy('typescript', 0, today)).rejects.toThrow()
  })

  it('awards XP once for a finished topic and revokes it on undo', async () => {
    await setTopicDone('react', true, today)
    await setTopicDone('react', true, today)
    expect(await totalXp()).toBe(30)
    expect((await loadTechState()).progress.get('react')?.status).toBe('done')

    await setTopicDone('react', false, today)
    expect(await totalXp()).toBe(0)
    expect((await loadTechState()).progress.get('react')?.status).toBe(
      'in-progress',
    )
  })
})
