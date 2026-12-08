/*
 * Tech Academy topic catalogue. Topics only: you study each one on your own
 * from sources you choose, within a budget of TOPIC_HOURS hours. Search terms
 * are starting points for finding material, not endorsed sources.
 * IDs are stored with progress: never change or reuse one.
 */

export const TOPIC_HOURS = 10

export type TechCategory =
  | 'foundations'
  | 'frontend'
  | 'backend'
  | 'cloud'
  | 'ai-data'
  | 'security'
  | 'emerging'
  | 'beyond-it'

export interface TechTopic {
  id: string
  category: TechCategory
  title: string
  summary: string
  searchTerms: string[]
}

export const techCategories: Array<{
  id: TechCategory
  label: string
  description: string
}> = [
  {
    id: 'foundations',
    label: 'Foundations',
    description: 'How computers, networks, and code fit together.',
  },
  {
    id: 'frontend',
    label: 'Front-end',
    description: 'Building what people see and use in the browser.',
  },
  {
    id: 'backend',
    label: 'Back-end',
    description: 'Servers, data, and the APIs behind applications.',
  },
  {
    id: 'cloud',
    label: 'Cloud & DevOps',
    description: 'Shipping, running, and watching software in production.',
  },
  {
    id: 'ai-data',
    label: 'AI & Data',
    description: 'Working with data, machine learning, and AI models.',
  },
  {
    id: 'security',
    label: 'Security & Privacy',
    description: 'Protecting systems, data, and yourself.',
  },
  {
    id: 'emerging',
    label: 'Emerging Technology',
    description: 'Newer fields worth understanding, including their limits.',
  },
  {
    id: 'beyond-it',
    label: 'Beyond IT',
    description: 'Skills and knowledge that matter in any career.',
  },
]

export const techTopics: TechTopic[] = [
  // Foundations
  {
    id: 'how-computers-work',
    category: 'foundations',
    title: 'How computers and operating systems work',
    summary:
      'CPU, memory, storage, processes, threads, and what an operating system does between your code and the hardware.',
    searchTerms: [
      'how a CPU executes instructions',
      'process vs thread',
      'operating system basics',
    ],
  },
  {
    id: 'networking-internet',
    category: 'foundations',
    title: 'Networking and how the internet works',
    summary:
      'IP addresses, TCP and UDP, DNS, routing, and what happens between typing a URL and seeing a page.',
    searchTerms: [
      'what happens when you type a URL',
      'TCP/IP model explained',
      'how DNS works',
    ],
  },
  {
    id: 'command-line-linux',
    category: 'foundations',
    title: 'Command line and Linux basics',
    summary:
      'Navigating files, permissions, pipes, processes, and package managers from a terminal.',
    searchTerms: [
      'Linux command line tutorial',
      'bash pipes and redirection',
      'Linux file permissions',
    ],
  },
  {
    id: 'git-version-control',
    category: 'foundations',
    title: 'Git and version control',
    summary:
      'Commits, branches, merging, rebasing, resolving conflicts, and pull-request workflows.',
    searchTerms: [
      'git branching tutorial',
      'git merge vs rebase',
      'pull request workflow',
    ],
  },
  {
    id: 'data-structures-algorithms',
    category: 'foundations',
    title: 'Data structures and algorithms',
    summary:
      'Arrays, hash maps, trees, graphs, sorting, searching, and Big-O reasoning about cost.',
    searchTerms: [
      'Big O notation explained',
      'hash map how it works',
      'graph traversal BFS DFS',
    ],
  },
  {
    id: 'programming-paradigms',
    category: 'foundations',
    title: 'Programming paradigms',
    summary:
      'Imperative, object-oriented, and functional styles, and when each one makes code easier to reason about.',
    searchTerms: [
      'functional vs object oriented programming',
      'pure functions immutability',
      'SOLID principles',
    ],
  },

  // Front-end
  {
    id: 'modern-javascript',
    category: 'frontend',
    title: 'Modern JavaScript',
    summary:
      'Scope, closures, the event loop, promises, async/await, and modules: the language under every front-end framework.',
    searchTerms: [
      'JavaScript event loop explained',
      'JavaScript closures',
      'async await error handling',
    ],
  },
  {
    id: 'typescript',
    category: 'frontend',
    title: 'TypeScript',
    summary:
      'Static types, narrowing, generics, and utility types for safer, self-documenting JavaScript.',
    searchTerms: [
      'TypeScript handbook',
      'TypeScript generics',
      'type narrowing TypeScript',
    ],
  },
  {
    id: 'html-css-layout',
    category: 'frontend',
    title: 'Semantic HTML and modern CSS layout',
    summary:
      'Meaningful markup, Flexbox, Grid, responsive design, and design tokens with CSS custom properties.',
    searchTerms: [
      'semantic HTML elements',
      'CSS grid vs flexbox',
      'responsive design container queries',
    ],
  },
  {
    id: 'react',
    category: 'frontend',
    title: 'React fundamentals',
    summary:
      'Components, props, state, effects, hooks, and how React decides what to re-render.',
    searchTerms: [
      'react.dev learn',
      'React useEffect when to use',
      'thinking in React',
    ],
  },
  {
    id: 'meta-frameworks-rendering',
    category: 'frontend',
    title: 'Meta-frameworks and rendering strategies',
    summary:
      'Client rendering, server-side rendering, static generation, and server components, as used by frameworks such as Next.js.',
    searchTerms: [
      'SSR vs SSG vs CSR',
      'React server components explained',
      'Next.js app router',
    ],
  },
  {
    id: 'web-accessibility',
    category: 'frontend',
    title: 'Web accessibility',
    summary:
      'WCAG principles, keyboard access, screen readers, ARIA, and colour contrast so everyone can use what you build.',
    searchTerms: [
      'WCAG 2.2 overview',
      'ARIA authoring practices',
      'keyboard accessibility testing',
    ],
  },
  {
    id: 'web-performance',
    category: 'frontend',
    title: 'Web performance',
    summary:
      'Core Web Vitals, loading strategies, code splitting, image optimisation, and measuring before optimising.',
    searchTerms: [
      'Core Web Vitals',
      'Lighthouse performance audit',
      'code splitting lazy loading',
    ],
  },
  {
    id: 'frontend-testing',
    category: 'frontend',
    title: 'Front-end testing',
    summary:
      'Unit, component, and end-to-end tests, and testing behaviour the way a user experiences it.',
    searchTerms: [
      'Testing Library guiding principles',
      'Playwright end to end testing',
      'testing trophy',
    ],
  },
  {
    id: 'mobile-cross-platform',
    category: 'frontend',
    title: 'Mobile and cross-platform apps',
    summary:
      'Native, cross-platform (React Native, Flutter), and Progressive Web Apps, and the trade-offs between them.',
    searchTerms: [
      'React Native vs Flutter',
      'progressive web app basics',
      'native vs cross platform trade-offs',
    ],
  },

  // Back-end
  {
    id: 'backend-fundamentals',
    category: 'backend',
    title: 'Back-end fundamentals with Node.js',
    summary:
      'HTTP servers, routing, middleware, request validation, and structuring a small service.',
    searchTerms: [
      'Node.js HTTP server tutorial',
      'Express or Fastify middleware',
      'input validation API',
    ],
  },
  {
    id: 'api-design',
    category: 'backend',
    title: 'API design: REST and GraphQL',
    summary:
      'Resources, status codes, versioning, pagination, and when GraphQL or RPC fits better than REST.',
    searchTerms: [
      'REST API design best practices',
      'HTTP status codes',
      'GraphQL vs REST',
    ],
  },
  {
    id: 'sql-databases',
    category: 'backend',
    title: 'Relational databases and SQL',
    summary:
      'Tables, joins, indexes, transactions, and schema design with a database such as PostgreSQL.',
    searchTerms: [
      'SQL joins explained',
      'database indexing',
      'database normalization',
    ],
  },
  {
    id: 'nosql-databases',
    category: 'backend',
    title: 'NoSQL databases',
    summary:
      'Document, key-value, and graph stores, and the consistency and modelling trade-offs they make.',
    searchTerms: [
      'SQL vs NoSQL',
      'document database data modeling',
      'CAP theorem',
    ],
  },
  {
    id: 'auth',
    category: 'backend',
    title: 'Authentication and authorisation',
    summary:
      'Passwords and hashing, sessions, tokens, OAuth 2.0, OpenID Connect, and passkeys.',
    searchTerms: [
      'session vs token authentication',
      'OAuth 2.0 explained',
      'passkeys WebAuthn',
    ],
  },
  {
    id: 'caching-queues',
    category: 'backend',
    title: 'Caching and message queues',
    summary:
      'Caching layers, cache invalidation, and asynchronous work with queues and event streams.',
    searchTerms: [
      'caching strategies Redis',
      'message queue explained',
      'event driven architecture',
    ],
  },
  {
    id: 'system-design',
    category: 'backend',
    title: 'System design fundamentals',
    summary:
      'Scaling, load balancing, replication, sharding, and reasoning about trade-offs in larger systems.',
    searchTerms: [
      'system design primer',
      'horizontal vs vertical scaling',
      'load balancer explained',
    ],
  },

  // Cloud & DevOps
  {
    id: 'cloud-fundamentals',
    category: 'cloud',
    title: 'Cloud computing fundamentals',
    summary:
      'Compute, storage, networking, and managed services on AWS, Google Cloud, or Azure, and how cloud pricing works.',
    searchTerms: [
      'cloud computing basics IaaS PaaS SaaS',
      'AWS core services overview',
      'cloud shared responsibility model',
    ],
  },
  {
    id: 'docker-containers',
    category: 'cloud',
    title: 'Docker and containers',
    summary:
      'Images, containers, Dockerfiles, volumes, and why containers make environments reproducible.',
    searchTerms: [
      'Docker getting started',
      'Dockerfile best practices',
      'container vs virtual machine',
    ],
  },
  {
    id: 'ci-cd',
    category: 'cloud',
    title: 'CI/CD pipelines',
    summary:
      'Automated builds, tests, and deployments, for example with GitHub Actions, and safe release practices.',
    searchTerms: [
      'GitHub Actions tutorial',
      'continuous integration vs delivery',
      'blue green deployment',
    ],
  },
  {
    id: 'kubernetes',
    category: 'cloud',
    title: 'Kubernetes basics',
    summary:
      'Pods, deployments, services, and how container orchestration schedules and heals workloads.',
    searchTerms: [
      'Kubernetes concepts explained',
      'Kubernetes pods deployments services',
      'when not to use Kubernetes',
    ],
  },
  {
    id: 'serverless-edge',
    category: 'cloud',
    title: 'Serverless and edge computing',
    summary:
      'Functions as a service, edge runtimes, cold starts, and which workloads suit them.',
    searchTerms: [
      'serverless explained',
      'edge functions vs serverless',
      'cold start serverless',
    ],
  },
  {
    id: 'observability',
    category: 'cloud',
    title: 'Observability: logs, metrics, and traces',
    summary:
      'Understanding running systems through structured logs, metrics, distributed tracing, and alerts.',
    searchTerms: [
      'observability logs metrics traces',
      'OpenTelemetry introduction',
      'SLO SLI explained',
    ],
  },
  {
    id: 'infrastructure-as-code',
    category: 'cloud',
    title: 'Infrastructure as Code',
    summary:
      'Defining servers, networks, and services in version-controlled code with tools such as Terraform.',
    searchTerms: [
      'infrastructure as code explained',
      'Terraform tutorial',
      'declarative vs imperative infrastructure',
    ],
  },

  // AI & Data
  {
    id: 'how-llms-work',
    category: 'ai-data',
    title: 'How large language models work',
    summary:
      'Tokens, embeddings, the transformer idea, training versus inference, and why models can produce confident errors.',
    searchTerms: [
      'transformer architecture explained',
      'what are tokens LLM',
      'LLM hallucination why',
    ],
  },
  {
    id: 'prompting-ai-coding',
    category: 'ai-data',
    title: 'Prompting and AI-assisted development',
    summary:
      'Writing clear instructions for AI models, giving context, checking output, and working with AI coding assistants responsibly.',
    searchTerms: [
      'prompt engineering guide',
      'AI coding assistant best practices',
      'reviewing AI generated code',
    ],
  },
  {
    id: 'building-with-llm-apis',
    category: 'ai-data',
    title: 'Building applications with AI model APIs',
    summary:
      'Calling model APIs, streaming, structured output, cost and rate limits, and evaluating quality.',
    searchTerms: [
      'LLM API tutorial',
      'structured output JSON LLM',
      'LLM evaluation evals',
    ],
  },
  {
    id: 'rag-vector-search',
    category: 'ai-data',
    title: 'Retrieval-augmented generation and vector search',
    summary:
      'Embeddings, vector databases, chunking, and grounding model answers in your own documents.',
    searchTerms: [
      'retrieval augmented generation explained',
      'vector database embeddings',
      'RAG chunking strategies',
    ],
  },
  {
    id: 'ai-agents',
    category: 'ai-data',
    title: 'AI agents and tool use',
    summary:
      'Models that plan and call tools, the Model Context Protocol (MCP), and keeping agents safe and observable.',
    searchTerms: [
      'AI agents tool use explained',
      'Model Context Protocol',
      'building effective agents',
    ],
  },
  {
    id: 'machine-learning-basics',
    category: 'ai-data',
    title: 'Machine learning fundamentals',
    summary:
      'Supervised and unsupervised learning, training and test data, overfitting, and common evaluation metrics.',
    searchTerms: [
      'machine learning crash course',
      'overfitting vs underfitting',
      'precision recall explained',
    ],
  },
  {
    id: 'python-data-analysis',
    category: 'ai-data',
    title: 'Python for data analysis',
    summary:
      'Python basics, pandas, cleaning data, and plotting to answer questions with real datasets.',
    searchTerms: [
      'pandas tutorial',
      'data cleaning Python',
      'exploratory data analysis',
    ],
  },
  {
    id: 'statistics-data-literacy',
    category: 'ai-data',
    title: 'Statistics and data literacy',
    summary:
      'Distributions, sampling, correlation versus causation, and reading charts and studies critically.',
    searchTerms: [
      'statistics for beginners',
      'correlation vs causation',
      'how to read a chart critically',
    ],
  },
  {
    id: 'ai-ethics-safety',
    category: 'ai-data',
    title: 'AI ethics, safety, and limitations',
    summary:
      'Bias, privacy, copyright questions, misuse, and what current AI systems can and cannot reliably do.',
    searchTerms: [
      'AI bias examples',
      'responsible AI principles',
      'AI limitations',
    ],
  },

  // Security & Privacy
  {
    id: 'web-security',
    category: 'security',
    title: 'Web application security',
    summary:
      'The OWASP Top 10: injection, XSS, CSRF, broken access control, and how to prevent them.',
    searchTerms: [
      'OWASP Top 10',
      'cross site scripting prevention',
      'SQL injection prevention',
    ],
  },
  {
    id: 'cryptography-basics',
    category: 'security',
    title: 'Cryptography basics',
    summary:
      'Hashing, symmetric and public-key encryption, digital signatures, and how TLS protects connections.',
    searchTerms: [
      'public key cryptography explained',
      'hashing vs encryption',
      'how TLS works',
    ],
  },
  {
    id: 'personal-cybersecurity',
    category: 'security',
    title: 'Personal cybersecurity and privacy',
    summary:
      'Password managers, multi-factor authentication, phishing, backups, and protecting your personal data.',
    searchTerms: [
      'password manager why',
      'how to spot phishing',
      'personal data privacy tips',
    ],
  },

  // Emerging Technology
  {
    id: 'webassembly',
    category: 'emerging',
    title: 'WebAssembly',
    summary:
      'Running compiled code from languages such as Rust or C++ in the browser and on servers, and when it helps.',
    searchTerms: [
      'WebAssembly explained',
      'Rust WebAssembly',
      'WASI server side WebAssembly',
    ],
  },
  {
    id: 'blockchain',
    category: 'emerging',
    title: 'Blockchain and distributed ledgers',
    summary:
      'How blockchains reach consensus, what smart contracts are, and where the technology is and is not a good fit.',
    searchTerms: [
      'how blockchain works',
      'smart contracts explained',
      'blockchain use cases and limitations',
    ],
  },
  {
    id: 'quantum-computing',
    category: 'emerging',
    title: 'Quantum computing basics',
    summary:
      'Qubits, superposition, entanglement, and which problems quantum computers may help with, without the hype.',
    searchTerms: [
      'quantum computing for beginners',
      'qubit superposition explained',
      'post quantum cryptography',
    ],
  },
  {
    id: 'iot-edge-devices',
    category: 'emerging',
    title: 'Internet of Things and embedded devices',
    summary:
      'Sensors, microcontrollers, connectivity, and the security problems of connected devices.',
    searchTerms: [
      'IoT basics',
      'Arduino vs Raspberry Pi',
      'IoT security risks',
    ],
  },
  {
    id: 'spatial-computing',
    category: 'emerging',
    title: 'AR, VR, and spatial computing',
    summary:
      'Augmented and virtual reality, how headsets track the world, and where these interfaces are being used.',
    searchTerms: [
      'augmented reality vs virtual reality',
      'spatial computing explained',
      'WebXR introduction',
    ],
  },
  {
    id: 'robotics-automation',
    category: 'emerging',
    title: 'Robotics and automation',
    summary:
      'Sensors, actuators, control loops, and how robots and software automation are changing work.',
    searchTerms: [
      'robotics basics',
      'robotic process automation',
      'automation and the future of work',
    ],
  },
  {
    id: 'clean-energy-tech',
    category: 'emerging',
    title: 'Clean energy and climate technology',
    summary:
      'Solar, wind, batteries, electric vehicles, and the grid: how the energy transition works technically.',
    searchTerms: [
      'how solar panels work',
      'lithium ion battery explained',
      'electric grid energy storage',
    ],
  },
  {
    id: 'biotechnology',
    category: 'emerging',
    title: 'Biotechnology basics',
    summary:
      'DNA, gene editing with CRISPR, mRNA vaccines, and the ethical questions they raise.',
    searchTerms: [
      'CRISPR explained',
      'how mRNA vaccines work',
      'bioethics gene editing',
    ],
  },

  // Beyond IT
  {
    id: 'product-ux',
    category: 'beyond-it',
    title: 'Product thinking and UX design',
    summary:
      'Understanding users, defining problems, prototyping, and usability testing before building.',
    searchTerms: [
      'product management basics',
      'UX design process',
      'usability testing',
    ],
  },
  {
    id: 'agile-project-management',
    category: 'beyond-it',
    title: 'Agile and project management',
    summary:
      'Scrum, Kanban, estimating, prioritising, and running a project from plan to delivery.',
    searchTerms: [
      'Scrum guide',
      'Kanban vs Scrum',
      'project prioritization frameworks',
    ],
  },
  {
    id: 'technical-writing',
    category: 'beyond-it',
    title: 'Technical writing and documentation',
    summary:
      'Writing clear READMEs, guides, decision records, and explanations for different audiences.',
    searchTerms: [
      'technical writing course',
      'Diataxis documentation framework',
      'architecture decision records',
    ],
  },
  {
    id: 'communication-presentation',
    category: 'beyond-it',
    title: 'Communication and presenting',
    summary:
      'Structuring a message, presenting ideas clearly, giving and receiving feedback, and negotiating.',
    searchTerms: [
      'how to structure a presentation',
      'giving constructive feedback',
      'negotiation basics',
    ],
  },
  {
    id: 'digital-marketing',
    category: 'beyond-it',
    title: 'Digital marketing and SEO',
    summary:
      'Search engine optimisation, content strategy, analytics, and how products find their audience online.',
    searchTerms: [
      'SEO for beginners',
      'content marketing strategy',
      'marketing funnel explained',
    ],
  },
  {
    id: 'business-entrepreneurship',
    category: 'beyond-it',
    title: 'Business models and entrepreneurship',
    summary:
      'Business models, unit economics, validating ideas, and how startups and small businesses grow.',
    searchTerms: [
      'business model canvas',
      'unit economics explained',
      'lean startup',
    ],
  },
  {
    id: 'personal-finance',
    category: 'beyond-it',
    title: 'Personal finance and investing',
    summary:
      'Budgeting, emergency funds, debt, compound interest, inflation, and the basics of diversified investing.',
    searchTerms: [
      'personal finance basics',
      'compound interest explained',
      'index fund diversification',
    ],
  },
  {
    id: 'learning-how-to-learn',
    category: 'beyond-it',
    title: 'Learning how to learn',
    summary:
      'Retrieval practice, spacing, deliberate practice, and planning self-directed study that sticks.',
    searchTerms: [
      'retrieval practice',
      'spaced repetition',
      'deliberate practice',
    ],
  },
]
