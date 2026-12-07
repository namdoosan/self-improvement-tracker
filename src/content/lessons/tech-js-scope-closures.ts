import type { Lesson, QuizQuestion } from '../types'

const id = 'tech-js-scope-closures'

export const lesson: Lesson = {
  id,
  version: 1,
  title: 'JavaScript scope and closures',
  summary:
    'How JavaScript decides which variable a name refers to, how let, const, and var differ, what a closure keeps alive, and how closures cause the classic loop bug and stale state in React.',
  track: 'tech',
  level: 'Intermediate',
  estimatedMinutes: 40,
  tags: ['javascript', 'scope', 'closures', 'react'],
  objectives: [
    'Explain lexical scope and how JavaScript resolves a variable name.',
    'Compare the scope rules of var, let, and const, including the temporal dead zone.',
    'Explain what a closure is and why it can keep variables alive.',
    'Recognise and fix the var-in-a-loop bug and stale closures in React effects.',
  ],
  introduction: `Closures are behind many everyday patterns in front-end code: event handlers, debounce helpers, custom hooks, and module-private state. They also cause some of the most confusing bugs, such as an interval that always reads an old value of state.

All code examples in this lesson are runnable in a browser console or Node.js unless marked otherwise.`,
  sections: [
    {
      id: 'lexical-scope',
      heading: 'Lexical scope',
      bodyMarkdown: `**Scope** is the region of code where a name is visible. JavaScript uses **lexical scope**: which variable a name refers to is decided by *where the code is written*, not by where a function is called from.

When the engine meets a name, it looks in the current scope, then the enclosing scope, and so on outward until it reaches the global scope. If the name is not found, it throws a \`ReferenceError\`.

\`\`\`js
const label = 'global'

function readLabel() {
  return label
}

function callWithLocal() {
  const label = 'local'
  return readLabel()
}

console.log(callWithLocal()) // 'global'
\`\`\`

\`readLabel\` was written at the top level, so it sees the top-level \`label\`, even though it was *called* from inside a function with its own \`label\`.`,
    },
    {
      id: 'block-scope',
      heading: 'var, let, and const',
      bodyMarkdown: `- \`let\` and \`const\` are **block-scoped**: visible only inside the nearest \`{ … }\`.
- \`var\` is **function-scoped**: visible throughout the enclosing function, ignoring blocks.

\`\`\`js
function demo() {
  if (true) {
    var a = 1
    let b = 2
  }
  console.log(a) // 1
  try {
    console.log(b)
  } catch (error) {
    console.log(error.name) // 'ReferenceError'
  }
}

demo()
\`\`\`

\`let\` and \`const\` declarations are hoisted to the top of their block but cannot be read before the declaration line runs. The period between the start of the block and the declaration is called the **temporal dead zone**; reading the variable there throws a \`ReferenceError\`. A \`var\` read early gives \`undefined\` instead, which tends to hide bugs.

\`const\` prevents *reassigning* the variable. It does not make objects immutable: \`const user = {}\` still allows \`user.name = 'Sari'\`.`,
    },
    {
      id: 'closures',
      heading: 'Closures',
      bodyMarkdown: `A **closure** is a function together with the variables from the scope where it was created. When an inner function is returned or passed elsewhere, it keeps access to those variables, even after the outer function has finished.

\`\`\`js
function createCounter() {
  let count = 0
  return {
    increment() {
      count += 1
      return count
    },
    current() {
      return count
    },
  }
}

const a = createCounter()
const b = createCounter()
a.increment()
a.increment()
b.increment()
console.log(a.current(), b.current()) // 2 1
\`\`\`

Each call to \`createCounter\` creates a new \`count\`. Nothing outside can change it except through the returned functions, which is a simple way to keep state private.

A closure keeps a reference to the **variable**, not a copy of its value at creation time:

\`\`\`js
let message = 'hello'
const read = () => message
message = 'updated'
console.log(read()) // 'updated'
\`\`\``,
    },
    {
      id: 'loop-bug',
      heading: 'The classic loop bug',
      bodyMarkdown: `\`\`\`js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('var', i), 0)
}
// var 3, var 3, var 3

for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log('let', j), 0)
}
// let 0, let 1, let 2
\`\`\`

With \`var\` there is a single \`i\` shared by all three callbacks. By the time they run, the loop has finished and \`i\` is 3. With \`let\`, each loop iteration gets a fresh binding, so each callback closes over its own \`j\`.`,
    },
    {
      id: 'react',
      heading: 'Closures in React: stale state',
      bodyMarkdown: `Every render of a React component is a new function call, so each render's event handlers and effects close over **that render's** props and state. Problems appear when a long-lived callback keeps using an old render's values.

This component is meant to count seconds (a React component, not runnable on its own):

\`\`\`jsx
function Timer() {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds(seconds + 1) // bug: this closure always sees seconds = 0
    }, 1000)
    return () => clearInterval(id)
  }, []) // effect created once, so its closure is never refreshed

  return <p>{seconds}s</p>
}
\`\`\`

It shows 1 and then stays at 1, because the interval callback was created during the first render, when \`seconds\` was 0. One fix is the **updater function**, which receives the latest state instead of reading it from the closure:

\`\`\`jsx
setSeconds((current) => current + 1)
\`\`\`

Another is to list the value in the dependency array so the effect re-runs with fresh values, which suits cases where the effect genuinely depends on them.`,
    },
  ],
  practicalTask: {
    task: `Write a function \`once(fn)\` that returns a new function. The first time the new function is called, it calls \`fn\` with the same arguments and returns its result. Every later call returns that first result without calling \`fn\` again. Test it with a function that logs when it runs.`,
    expectedOutcome: `Your \`once\` uses a closure to remember whether \`fn\` has run and what it returned. Calling the wrapped function three times logs once and returns the same value three times. One possible solution:

\`\`\`js
function once(fn) {
  let called = false
  let result
  return function (...args) {
    if (!called) {
      called = true
      result = fn.apply(this, args)
    }
    return result
  }
}

const init = once(() => {
  console.log('initialising')
  return 42
})
console.log(init(), init(), init()) // logs 'initialising' once, then 42 42 42
\`\`\``,
  },
  criticalThinkingPrompt: {
    prompt:
      'Without using code, explain to a colleague why each counter created by createCounter keeps its own count, and why the var loop prints 3 three times. Then find one closure in code you work with and describe what variables it keeps alive.',
    guidance: ['Use the words "scope", "variable", and "reference" precisely.'],
  },
  keyTakeaways: [
    'JavaScript resolves names lexically: by where code is written, searching outward through enclosing scopes.',
    'let and const are block-scoped and have a temporal dead zone; var is function-scoped.',
    'A closure is a function plus access to the variables of the scope where it was created.',
    'Closures reference variables, not snapshots of values; var in loops shares one variable.',
    'In React, long-lived callbacks can capture stale state; use updater functions or correct dependencies.',
  ],
  quizIds: [`${id}-q1`, `${id}-q2`, `${id}-q3`, `${id}-q4`, `${id}-q5`],
  references: [
    {
      id: 'mdn-closures',
      authorOrOrganization: 'MDN Web Docs',
      title: 'Closures',
      sourceType: 'official-docs',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures',
    },
    {
      id: 'mdn-let',
      authorOrOrganization: 'MDN Web Docs',
      title: 'let',
      sourceType: 'official-docs',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let',
    },
    {
      id: 'react-usestate',
      authorOrOrganization: 'React',
      title: 'useState: Updating state based on the previous state',
      sourceType: 'official-docs',
      url: 'https://react.dev/reference/react/useState',
    },
    {
      id: 'ecma-262',
      authorOrOrganization: 'Ecma International (TC39)',
      title: 'ECMAScript Language Specification (ECMA-262)',
      sourceType: 'official-docs',
      url: 'https://tc39.es/ecma262/',
    },
    {
      id: 'simpson-2020',
      authorOrOrganization: 'Simpson, K.',
      title: "You Don't Know JS Yet: Scope & Closures (2nd ed.)",
      publicationYear: 2020,
      sourceType: 'book',
    },
  ],
  glossary: [
    {
      term: 'Scope',
      definition: 'The region of code where a name is visible.',
      indonesianNote: 'Cakupan (ruang lingkup) variabel.',
    },
    {
      term: 'Lexical scope',
      definition: 'Scope decided by where code is written in the source.',
      indonesianNote:
        'Cakupan leksikal: ditentukan oleh posisi penulisan kode, bukan tempat fungsi dipanggil.',
    },
    {
      term: 'Closure',
      definition:
        'A function together with access to the variables of the scope where it was created.',
      indonesianNote:
        'Closure: fungsi yang "mengingat" variabel dari lingkungan tempat ia dibuat.',
    },
    {
      term: 'Temporal dead zone',
      definition:
        'The part of a block before a let/const declaration, where reading the variable throws.',
      indonesianNote:
        'Zona mati sementara: variabel let/const belum boleh diakses sebelum dideklarasikan.',
    },
    {
      term: 'Stale closure',
      definition:
        'A callback that keeps reading old values from the render or scope in which it was created.',
      indonesianNote: 'Closure basi: callback yang masih memakai nilai lama.',
    },
  ],
}

export const questions: QuizQuestion[] = [
  {
    id: `${id}-q1`,
    lessonId: id,
    type: 'single-select',
    prompt: `What does \`g()\` return?

\`\`\`js
let x = 1
function f() { return x }
function g() { let x = 2; return f() }
\`\`\``,
    options: [
      {
        id: 'a',
        text: '1',
        feedback: 'Correct: f sees the x where f was written.',
      },
      {
        id: 'b',
        text: '2',
        feedback: 'That would be dynamic scope; JavaScript is lexical.',
      },
      {
        id: 'c',
        text: 'undefined',
        feedback: 'x is defined in the outer scope.',
      },
      {
        id: 'd',
        text: 'It throws a ReferenceError',
        feedback: 'f can reach the top-level x.',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Name resolution depends on where f is defined, not on where it is called.',
  },
  {
    id: `${id}-q2`,
    lessonId: id,
    type: 'single-select',
    prompt: `What does this log?

\`\`\`js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0)
}
\`\`\``,
    options: [
      { id: 'a', text: '0, 1, 2', feedback: 'That happens with let, not var.' },
      {
        id: 'b',
        text: '3, 3, 3',
        feedback: 'Correct: all callbacks share one i.',
      },
      {
        id: 'c',
        text: 'undefined three times',
        feedback: 'i has a value when the callbacks run.',
      },
      {
        id: 'd',
        text: '0, 0, 0',
        feedback: 'The callbacks read i after the loop ends.',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'var creates one function-scoped variable; by the time the callbacks run, it is 3.',
  },
  {
    id: `${id}-q3`,
    lessonId: id,
    type: 'true-false',
    statement:
      'A closure stores a copy of each variable’s value at the moment the function was created.',
    correctValue: false,
    explanation:
      'A closure keeps a reference to the variable, so it sees later changes.',
  },
  {
    id: `${id}-q4`,
    lessonId: id,
    type: 'multi-select',
    prompt: 'Which declarations are block-scoped?',
    options: [
      { id: 'a', text: 'let', feedback: 'Block-scoped.' },
      { id: 'b', text: 'const', feedback: 'Block-scoped.' },
      { id: 'c', text: 'var', feedback: 'Function-scoped.' },
      {
        id: 'd',
        text: 'A var declared inside an if block',
        feedback: 'Still function-scoped; the block is ignored.',
      },
    ],
    correctOptionIds: ['a', 'b'],
    explanation: 'let and const respect blocks; var ignores them.',
  },
  {
    id: `${id}-q5`,
    lessonId: id,
    type: 'single-select',
    prompt:
      'An interval created once in a useEffect calls `setCount(count + 1)` but the count stops at 1. Which change fixes it while keeping the effect created once?',
    options: [
      {
        id: 'a',
        text: 'Use setCount((c) => c + 1)',
        feedback: 'Correct: the updater receives the latest state.',
      },
      {
        id: 'b',
        text: 'Declare count with var',
        feedback: 'State is managed by React; var does not help.',
      },
      {
        id: 'c',
        text: 'Increase the interval delay',
        feedback: 'The callback would still read the stale value.',
      },
      {
        id: 'd',
        text: 'Remove the cleanup function',
        feedback: 'That leaks intervals and does not fix staleness.',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'The updater function avoids reading state from the stale closure.',
  },
]
