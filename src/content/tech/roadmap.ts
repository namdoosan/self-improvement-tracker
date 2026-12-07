import type { TechRoadmapWeek } from '../types'

// PRD §6.5. Lesson IDs listed here must exist in the lesson registry (checked by tests).
export const techRoadmap: TechRoadmapWeek[] = [
  {
    week: 1,
    focus: 'JavaScript execution, scope, closures, and runtime fundamentals',
    practicalOutput:
      'Explain and demonstrate scope and closure behaviour with small examples',
    lessonIds: ['tech-js-scope-closures'],
  },
  {
    week: 2,
    focus:
      'Async JavaScript, promises, fetch, error handling, and cancellation concepts',
    practicalOutput:
      'Build a small data-fetching flow with loading, error, and empty states',
    lessonIds: [],
  },
  {
    week: 3,
    focus:
      'TypeScript types, narrowing, generics, utility types, and safe boundaries',
    practicalOutput: 'Type a small API response and reusable utility function',
    lessonIds: [],
  },
  {
    week: 4,
    focus: 'React rendering, state, effects, and component lifecycle concepts',
    practicalOutput:
      'Refactor a component to make state and effects predictable',
    lessonIds: [],
  },
  {
    week: 5,
    focus: 'Hooks, custom hooks, forms, and component composition',
    practicalOutput: 'Build a reusable form interaction with validation',
    lessonIds: [],
  },
  {
    week: 6,
    focus: 'Server state, caching, mutations, and query invalidation',
    practicalOutput:
      'Implement a small CRUD data flow using a query library conceptually or in a sandbox',
    lessonIds: [],
  },
  {
    week: 7,
    focus: 'Front-end architecture, module boundaries, and design patterns',
    practicalOutput: 'Draw and implement a feature-oriented folder structure',
    lessonIds: [],
  },
  {
    week: 8,
    focus: 'Routing, state ownership, and application-level data flow',
    practicalOutput:
      'Build a small multi-route feature with clear state ownership',
    lessonIds: [],
  },
  {
    week: 9,
    focus: 'Testing strategy and debugging workflow',
    practicalOutput: 'Write unit and component tests for a small feature',
    lessonIds: [],
  },
  {
    week: 10,
    focus: 'Performance, accessibility, and browser rendering',
    practicalOutput: 'Audit and improve one page using measurable checks',
    lessonIds: [],
  },
  {
    week: 11,
    focus: 'Browser APIs, HTTP, client-side storage, and security basics',
    practicalOutput:
      'Build a small browser-storage feature and document its constraints',
    lessonIds: [],
  },
  {
    week: 12,
    focus: 'Front-end system design and technical trade-offs',
    practicalOutput:
      'Design and present a small front-end system with decisions and trade-offs',
    lessonIds: [],
  },
]
