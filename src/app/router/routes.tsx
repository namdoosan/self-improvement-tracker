import { Navigate, type RouteObject } from 'react-router'
import { AppLayout } from '@/app/layouts/AppLayout'
import { ReflectHubPage } from '@/app/pages/HubPages'
import { MorePage } from '@/app/pages/MorePage'
import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { RouteError } from '@/components/shared/RouteError'
import { LoadingState } from '@/components/shared/StateMessages'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { SettingsPage } from '@/features/settings/SettingsPage'

// Feature modules are lazy-loaded: every child route of a module imports the same chunk.
const routine = () => import('@/features/routine')
const habits = () => import('@/features/habits')
const learning = () => import('@/features/learning')
const memory = () => import('@/features/memory')
const criticalThinking = () => import('@/features/critical-thinking')
const english = () => import('@/features/english')
const journal = () => import('@/features/journal')
const vault = () => import('@/features/vault')
const progress = () => import('@/features/progress')

const personalRoutes: RouteObject[] = [
  {
    path: 'journal',
    lazy: async () => ({ Component: (await journal()).JournalLayout }),
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await journal()).JournalView }),
      },
      // Mood check-ins moved to My Habit Tracker; keep old links working.
      { path: 'mood', element: <Navigate to="/habits/mood" replace /> },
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
  {
    path: 'progress',
    lazy: async () => ({ Component: (await progress()).ProgressPage }),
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
              // Habits moved to My Habit Tracker; keep old links working.
              {
                path: 'habits',
                element: <Navigate to="/habits/manage" replace />,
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
            path: 'habits',
            children: [
              {
                index: true,
                lazy: async () => ({
                  Component: (await habits()).HabitTrackerPage,
                }),
              },
              {
                path: 'water',
                lazy: async () => ({ Component: (await habits()).WaterPage }),
              },
              {
                path: 'mood',
                lazy: async () => ({ Component: (await habits()).MoodPage }),
              },
              {
                path: 'sleep',
                lazy: async () => ({ Component: (await habits()).SleepPage }),
              },
              {
                path: 'period',
                lazy: async () => ({ Component: (await habits()).PeriodPage }),
              },
              {
                path: 'manage',
                lazy: async () => ({
                  Component: (await habits()).ManageHabitsPage,
                }),
              },
            ],
          },
          {
            path: 'learn',
            lazy: async () => ({ Component: (await learning()).LearnHubPage }),
          },
          { path: 'reflect', element: <ReflectHubPage /> },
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
            lazy: async () => ({
              Component: (await learning()).TechAcademyPage,
            }),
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
          { path: 'settings', element: <SettingsPage /> },
          { path: 'more', element: <MorePage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
