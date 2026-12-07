import { beforeEach, describe, expect, it } from 'vitest'
import { placementTest } from '@/content/english/placement'
import { estimatePlacement } from '@/services/english/placement'
import { db } from './db'
import * as english from './repositories/englishRepository'
import * as reasoning from './repositories/reasoningRepository'

beforeEach(async () => {
  await db.delete({ disableAutoOpen: false })
})

describe('reasoning responses', () => {
  it('saves a self-reviewed response, clears the draft, and lists newest first', async () => {
    await reasoning.saveReasoningDraft('ex1', 'draft text')
    await reasoning.saveResponse(
      { exerciseId: 'ex1', response: 'first', selfScores: { logic: 2 } },
      '2026-12-07',
    )
    await new Promise((r) => setTimeout(r, 5))
    await reasoning.saveResponse(
      { exerciseId: 'ex1', response: 'second', selfScores: { logic: 3 } },
      '2026-12-08',
    )
    expect(await reasoning.getReasoningDraft('ex1')).toBeUndefined()
    expect(
      (await reasoning.listResponses('ex1')).map((r) => r.response),
    ).toEqual(['second', 'first'])
  })
})

describe('English placement', () => {
  it('stores the estimate as the current stage, then allows a manual change', async () => {
    await english.savePlacementDraft({ x: { value: 'a' } })
    const estimate = estimatePlacement(placementTest.items, {})
    await english.savePlacement(placementTest.id, {}, estimate, '2026-12-07')
    expect(await english.getEnglishLevel()).toMatchObject({
      level: 'A2',
      source: 'placement',
    })
    expect(await english.getPlacementDraft()).toBeUndefined()

    await english.setEnglishLevel('B1', 'manual')
    expect(await english.getEnglishLevel()).toMatchObject({
      level: 'B1',
      source: 'manual',
    })
    expect(await english.listAssessments()).toHaveLength(1)
  })
})
