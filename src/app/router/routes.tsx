import type { RouteObject } from 'react-router'
import { AppLayout } from '@/app/layouts/AppLayout'
import { primaryModules } from '@/app/navigation'
import { MorePage } from '@/app/pages/MorePage'
import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { ModulePlaceholder } from '@/components/shared/ModulePlaceholder'
import { RouteError } from '@/components/shared/RouteError'
import { LoadingState } from '@/components/shared/StateMessages'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { SettingsPage } from '@/features/settings/SettingsPage'

// Modules not built yet render an honest placeholder. Built modules are
// lazy-loaded: every child route of a module imports the same chunk.
const plannedRoutes: RouteObject[] = primaryModules
  .filter((module) => module.planned)
  .map((module) => ({
    path: module.path.slice(1),
    element: <ModulePlaceholder module={module} />,
  }))

const routine = () => import('@/features/routine')
const learning = () => import('@/features/learning')
const memory = () => import('@/features/memory')
const criticalThinking = () => import('@/features/critical-thinking')
const english = () => import('@/features/english')
const journal = () => import('@/features/journal')
const vault = () => import('@/features/vault')

const personalRoutes: RouteObject[] = [
  {
    path: 'journal',
    lazy: async () => ({ Component: (await journal()).JournalLayout }),
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await journal()).JournalView }),
      },
      {
        path: 'mood',
        lazy: async () => ({ Component: (await journal()).MoodView }),
      },
      {
        path: 'focus',
        lazy: async () => ({ Component: (await journal()).FocusView }),
      },
      {
        path: 'distractions',
        lazy: async () => ({ Component: (await journal()).DistractionsView }),
      },
    ],
  },
  {
    path: 'vault',
    lazy: async () => ({ Component: (await vault()).VaultPage }),
  },
]

const labRoutes: RouteObject[] = [
  {
    path: 'critical-thinking',
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await criticalThinking()).CriticalThinkingLab,
        }),
      },
      {
        path: ':exerciseId',
        lazy: async () => ({
          Component: (await criticalThinking()).ExercisePage,
        }),
      },
    ],
  },
  {
    path: 'english',
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await english()).EnglishLab }),
      },
      {
        path: 'placement',
        lazy: async () => ({ Component: (await english()).PlacementPage }),
      },
      {
        path: ':activityId',
        lazy: async () => ({
          Component: (await english()).EnglishActivityPage,
        }),
      },
    ],
  },
]

export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    errorElement: <RouteError />, // layout itself failed: render without the shell
    hydrateFallbackElement: <LoadingState />,
    children: [
      {
        errorElement: <RouteError />, // page failed: keep the shell and navigation
        children: [
          { index: true, element: <DashboardPage /> },
          {
            path: 'routine',
            lazy: async () => ({ Component: (await routine()).RoutineLayout }),
            children: [
              {
                index: true,
                lazy: async () => ({ Component: (await routine()).TodayView }),
              },
              {
                path: 'week',
                lazy: async () => ({ Component: (await routine()).WeekView }),
              },
              {
                path: 'manage',
                lazy: async () => ({
                  Component: (await routine()).ManageRoutine,
                }),
              },
              {
                path: 'habits',
                lazy: async () => ({ Component: (await routine()).HabitsView }),
              },
              {
                path: 'workouts',
                lazy: async () => ({
                  Component: (await routine()).WorkoutsView,
                }),
              },
            ],
          },
          {
            path: 'knowledge',
            children: [
              {
                index: true,
                lazy: async () => ({
                  Component: (await learning()).KnowledgeAcademyPage,
                }),
              },
              {
                path: ':lessonId',
                lazy: async () => ({
                  Component: (await learning()).LessonPage,
                }),
              },
            ],
          },
          {
            path: 'tech',
            children: [
              {
                index: true,
                lazy: async () => ({
                  Component: (await learning()).TechAcademyPage,
                }),
              },
              {
                path: ':lessonId',
                lazy: async () => ({
                  Component: (await learning()).LessonPage,
                }),
              },
            ],
          },
          {
            path: 'memory',
            children: [
              {
                lazy: async () => ({
                  Component: (await memory()).MemoryLayout,
                }),
                children: [
                  {
                    index: true,
                    lazy: async () => ({
                      Component: (await memory()).ReviewQueue,
                    }),
                  },
                  {
                    path: 'assessment',
                    lazy: async () => ({
                      Component: (await memory()).DailyAssessment,
                    }),
                  },
                  {
                    path: 'flashcards',
                    lazy: async () => ({
                      Component: (await memory()).FlashcardsView,
                    }),
                  },
                  {
                    path: 'history',
                    lazy: async () => ({
                      Component: (await memory()).QuizHistory,
                    }),
                  },
                ],
              },
              {
                path: 'quiz/:lessonId',
                lazy: async () => ({ Component: (await memory()).LessonQuiz }),
              },
            ],
          },
          ...labRoutes,
          ...personalRoutes,
          ...plannedRoutes,
          { path: 'settings', element: <SettingsPage /> },
          { path: 'more', element: <MorePage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
