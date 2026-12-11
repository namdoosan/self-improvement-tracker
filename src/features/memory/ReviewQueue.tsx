import { useLiveQuery } from 'dexie-react-hooks'
import { CheckCircle2 } from 'lucide-react'
import { ProgressBar } from '@/components/shared/ProgressBar'
import { useState } from 'react'
import { Link } from 'react-router'
import { getLesson, getQuestion } from '@/content'
import { getBundledFlashcard } from '@/content/flashcards'
import {
  EmptyState,
  ErrorMessage,
  LoadingState,
} from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import { inputClass } from '@/components/ui/field-props'
import * as cardRepo from '@/database/repositories/flashcardRepository'
import * as reviewRepo from '@/database/repositories/reviewRepository'
import type { ReviewSchedule } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { inBackground } from '@/lib/background'
import { formatLocalDate } from '@/lib/date'
import { cn } from '@/lib/utils'
import { isCorrect, type QuizAnswer } from '@/services/quiz/scoring'
import {
  gradeFromAnswer,
  gradeLabels,
  type ReviewGrade,
} from '@/services/spaced-repetition/schedule'
import { useDueSummary } from './hooks'
import { QuestionView } from './QuestionView'

const SESSION_LIMIT = 20
const ALL_GRADES: ReviewGrade[] = ['again', 'hard', 'good', 'easy']

type GradeCounts = Partial<Record<ReviewGrade, number>>

const typeLabels = {
  flashcard: 'flashcards',
  question: 'questions',
  lesson: 'lesson recalls',
} as const

export function ReviewQueue() {
  const today = useToday()
  const summary = useDueSummary(today)
  const [session, setSession] = useState<ReviewSchedule[] | null>(null)
  const [finished, setFinished] = useState<{
    count: number
    byGrade: GradeCounts
  } | null>(null)

  if (!summary) return <LoadingState />

  if (session) {
    return (
      <ReviewSession
        items={session}
        onFinish={(count, byGrade) => {
          setSession(null)
          setFinished({ count, byGrade })
          inBackground(reviewRepo.completeReviewSession(count, today))
        }}
      />
    )
  }

  const counts = (['flashcard', 'question', 'lesson'] as const)
    .map((type) => ({
      type,
      count: summary.due.filter((s) => s.itemType === type).length,
    }))
    .filter((c) => c.count > 0)

  return (
    <div className="space-y-6">
      {finished !== null && (
        <output className="flex items-start gap-2 rounded-lg bg-sage/10 px-4 py-3 text-sm">
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0 text-sage"
            aria-hidden="true"
          />
          <span>
            <span className="font-bold">
              Review session complete: {finished.count}{' '}
              {finished.count === 1 ? 'item' : 'items'} reviewed.
            </span>
            {finished.count > 0 && (
              <span className="block text-muted-foreground">
                {ALL_GRADES.filter((g) => finished.byGrade[g])
                  .map((g) => `${gradeLabels[g].label} ${finished.byGrade[g]}`)
                  .join(' · ')}
              </span>
            )}
          </span>
        </output>
      )}
      <p className="max-w-2xl text-sm text-muted-foreground">
        Items you got wrong or found hard come back sooner; items you know well
        come back after longer gaps. This is retrieval practice for what you
        have learned, not a medical or IQ intervention.
      </p>
      {summary.due.length === 0 ? (
        <EmptyState
          title="Nothing due right now"
          action={
            <Link
              to="/memory/assessment"
              className={buttonVariants({ variant: 'outline' })}
            >
              Take the daily assessment
            </Link>
          }
        >
          {summary.next
            ? `Your next review is due on ${formatLocalDate(summary.next)}.`
            : 'Open a lesson or take a quiz to start building your review queue.'}
        </EmptyState>
      ) : (
        <Card className="space-y-4">
          <h2 className="text-xl">
            {summary.due.length} {summary.due.length === 1 ? 'item' : 'items'}{' '}
            due
          </h2>
          <ul className="text-sm text-muted-foreground">
            {counts.map((c) => (
              <li key={c.type}>
                {c.count} {typeLabels[c.type]}
              </li>
            ))}
          </ul>
          <Button
            onClick={() => setSession(summary.due.slice(0, SESSION_LIMIT))}
          >
            Start review
            {summary.due.length > SESSION_LIMIT
              ? ` (first ${SESSION_LIMIT})`
              : ''}
          </Button>
        </Card>
      )}
    </div>
  )
}

function ReviewSession({
  items,
  onFinish,
}: {
  items: ReviewSchedule[]
  onFinish: (count: number, byGrade: GradeCounts) => void
}) {
  const today = useToday()
  const userCards = useLiveQuery(
    async () => new Map((await cardRepo.listUserCards()).map((c) => [c.id, c])),
    [],
  )
  const [index, setIndex] = useState(0)
  const [reviewed, setReviewed] = useState(0)
  const [byGrade, setByGrade] = useState<GradeCounts>({})
  const { error, run } = useAction()

  if (!userCards) return <LoadingState />
  const item = items[index]

  async function grade(grade: ReviewGrade | null) {
    if (
      grade &&
      !(await run(() =>
        reviewRepo.gradeItem(item.itemType, item.itemId, grade, today),
      ))
    )
      return
    const count = reviewed + (grade ? 1 : 0)
    const counts = grade
      ? { ...byGrade, [grade]: (byGrade[grade] ?? 0) + 1 }
      : byGrade
    setReviewed(count)
    setByGrade(counts)
    if (index + 1 >= items.length) onFinish(count, counts)
    else setIndex(index + 1)
  }

  let card: React.ReactNode
  if (item.itemType === 'flashcard') {
    const bundled = getBundledFlashcard(item.itemId)
    const user = userCards.get(item.itemId)
    const front = bundled?.front ?? user?.front
    const back = bundled?.back ?? user?.back
    card = front ? (
      <FlashcardReview
        key={item.id}
        front={front}
        back={back ?? ''}
        note={bundled?.note}
        onGrade={grade}
      />
    ) : null
  } else if (item.itemType === 'question') {
    const question = getQuestion(item.itemId)
    card = question ? (
      <QuestionReview key={item.id} questionId={question.id} onGrade={grade} />
    ) : null
  } else {
    const lesson = getLesson(item.itemId)
    card = lesson ? (
      <LessonRecall
        key={item.id}
        title={lesson.title}
        takeaways={lesson.keyTakeaways}
        onGrade={grade}
      />
    ) : null
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 text-sm font-bold">
        <span aria-live="polite">
          Item {index + 1} of {items.length}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onFinish(reviewed, byGrade)}
        >
          End session
        </Button>
      </div>
      <ProgressBar value={index} max={items.length} />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {card ?? (
        <Card className="space-y-3">
          <p>This item’s content is no longer available.</p>
          <Button variant="outline" onClick={() => grade(null)}>
            Skip
          </Button>
        </Card>
      )}
    </div>
  )
}

function GradeButtons({
  onGrade,
  labels,
  grades = ALL_GRADES,
}: {
  onGrade: (g: ReviewGrade) => void
  labels?: Partial<Record<ReviewGrade, string>>
  grades?: ReviewGrade[]
}) {
  return (
    <div
      className={cn(
        'grid gap-2',
        grades.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'sm:grid-cols-3',
      )}
    >
      {grades.map((g) => (
        <Button
          key={g}
          variant={g === 'good' ? 'default' : 'outline'}
          className="h-auto min-h-14 flex-col gap-0.5 rounded-md py-2 whitespace-normal"
          onClick={() => onGrade(g)}
        >
          <span>{labels?.[g] ?? gradeLabels[g].label}</span>
          <span className="text-xs font-normal opacity-80">
            {gradeLabels[g].hint}
          </span>
        </Button>
      ))}
    </div>
  )
}

function FlashcardReview({
  front,
  back,
  note,
  onGrade,
}: {
  front: string
  back: string
  note?: string
  onGrade: (g: ReviewGrade) => void
}) {
  const [shown, setShown] = useState(false)
  return (
    <Card className="space-y-5">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Flashcard
      </p>
      <p className="text-2xl font-bold">{front}</p>
      {!shown ? (
        <Button onClick={() => setShown(true)}>Show answer</Button>
      ) : (
        <>
          <div className="space-y-2 border-t border-border-subtle pt-4">
            <p>{back}</p>
            {note && (
              <p className="text-sm text-muted-foreground">
                <span className="font-medium">ID: </span>
                <span lang="id">{note}</span>
              </p>
            )}
          </div>
          <GradeButtons onGrade={onGrade} />
        </>
      )}
    </Card>
  )
}

function QuestionReview({
  questionId,
  onGrade,
}: {
  questionId: string
  onGrade: (g: ReviewGrade) => void
}) {
  const question = getQuestion(questionId)!
  const [answer, setAnswer] = useState<QuizAnswer>({})
  const [checked, setChecked] = useState(false)
  return (
    <Card className="space-y-5">
      <QuestionView
        question={question}
        number={1}
        answer={answer}
        onChange={checked ? undefined : setAnswer}
        reviewed={checked}
      />
      {!checked ? (
        <Button onClick={() => setChecked(true)}>Check answer</Button>
      ) : (
        <Button
          onClick={() =>
            onGrade(
              gradeFromAnswer(
                isCorrect(question, answer),
                Boolean(answer.unsure),
              ),
            )
          }
        >
          Continue
        </Button>
      )}
    </Card>
  )
}

function LessonRecall({
  title,
  takeaways,
  onGrade,
}: {
  title: string
  takeaways: string[]
  onGrade: (g: ReviewGrade) => void
}) {
  const [notes, setNotes] = useState('')
  const [shown, setShown] = useState(false)
  return (
    <Card className="space-y-4">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Lesson recall
      </p>
      <h2 className="text-xl">{title}</h2>
      <label htmlFor="lesson-recall" className="block text-sm font-medium">
        Write the main ideas you remember, then check.
      </label>
      <textarea
        id="lesson-recall"
        rows={4}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className={cn(inputClass, 'py-3')}
      />
      {!shown ? (
        <Button onClick={() => setShown(true)}>
          Check against key takeaways
        </Button>
      ) : (
        <>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {takeaways.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <GradeButtons
            onGrade={onGrade}
            grades={['again', 'hard', 'good']}
            labels={{
              again: 'Not yet',
              hard: 'Partly',
              good: 'Remembered well',
            }}
          />
        </>
      )}
    </Card>
  )
}
