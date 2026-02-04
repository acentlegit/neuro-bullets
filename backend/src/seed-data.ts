import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { UsersService } from './modules/users/users.service'
import { SessionsService } from './modules/sessions/sessions.service'
import { NeurobulletsService } from './modules/neurobullets/neurobullets.service'
import * as bcrypt from 'bcrypt'

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule)
  
  const usersService = app.get(UsersService)
  const sessionsService = app.get(SessionsService)
  const neurobulletsService = app.get(NeurobulletsService)

  console.log('🌱 Seeding sample data...\n')

  // Create demo user
  console.log('Creating demo user...')
  const hashedPassword = await bcrypt.hash('demo123', 10)
  
  let demoUser
  try {
    demoUser = await usersService.create('demo@example.com', hashedPassword, 'PROTEGE')
    console.log('✅ Demo user created: demo@example.com / demo123\n')
  } catch (error) {
    console.log('ℹ️  Demo user already exists, fetching...')
    demoUser = await usersService.findByEmail('demo@example.com')
    if (!demoUser) {
      console.log('❌ Could not create or find demo user')
      await app.close()
      return
    }
    console.log('✅ Using existing demo user\n')
  }

  // Sample sessions data
  const sampleSessions = [
    {
      title: 'Introduction to React Hooks',
      notes: `Today I learned about React Hooks, which are functions that let you use state and other React features in functional components.

Key concepts:
- useState: Manages component state
- useEffect: Handles side effects like API calls, subscriptions
- useContext: Accesses context values
- useRef: References DOM elements or mutable values

Example: const [count, setCount] = useState(0)

Benefits:
- Cleaner code than class components
- Easier to reuse stateful logic
- Better code organization

I practiced by building a counter app and a todo list. The useState hook is straightforward, but useEffect requires understanding the dependency array to avoid infinite loops.`,
      tags: ['react', 'javascript', 'hooks', 'frontend']
    },
    {
      title: 'Docker Containerization Basics',
      notes: `Learned about Docker and containerization today. Docker packages applications with all dependencies into containers.

Core concepts:
- Images: Templates for containers (like blueprints)
- Containers: Running instances of images
- Dockerfile: Instructions to build images
- Docker Compose: Multi-container orchestration

Key commands:
- docker build -t myapp .
- docker run -p 3000:3000 myapp
- docker ps (list running containers)
- docker-compose up

Benefits:
- Consistency across environments
- "Works on my machine" problem solved
- Easy deployment and scaling
- Isolated environments

Created my first Dockerfile for a Node.js app. The main challenge was understanding layers and caching for faster builds.`,
      tags: ['docker', 'devops', 'containers', 'deployment']
    },
    {
      title: 'REST API Design Best Practices',
      notes: `Studied REST API design principles and best practices for building scalable APIs.

Key principles:
1. Use proper HTTP methods (GET, POST, PUT, DELETE)
2. Use nouns for endpoints, not verbs
3. Use plural nouns (/users not /user)
4. Use HTTP status codes correctly
5. Version your API (/api/v1/)

Status codes:
- 200: Success
- 201: Created
- 400: Bad request
- 401: Unauthorized
- 404: Not found
- 500: Server error

Best practices:
- Pagination for large datasets
- Filtering and sorting options
- Consistent error responses
- Use JSON for data exchange
- Document with OpenAPI/Swagger

Example: GET /api/v1/users?page=1&limit=10&sort=name

Implemented these in my project and it made the API much more intuitive and maintainable.`,
      tags: ['api', 'rest', 'backend', 'design', 'best-practices']
    },
    {
      title: 'Git Branching Strategies',
      notes: `Learned about different Git branching strategies for team collaboration.

Git Flow:
- main: Production-ready code
- develop: Integration branch
- feature/*: New features
- release/*: Release preparation
- hotfix/*: Emergency fixes

GitHub Flow (simpler):
- main: Always deployable
- feature branches: Short-lived
- Pull requests for review
- Deploy from main

Commands:
- git checkout -b feature/new-feature
- git merge feature/new-feature
- git rebase main
- git cherry-pick <commit>

Best practices:
- Small, focused commits
- Descriptive commit messages
- Regular pulls from main
- Code review before merging
- Delete merged branches

Our team adopted GitHub Flow and it simplified our workflow significantly.`,
      tags: ['git', 'version-control', 'collaboration', 'workflow']
    },
    {
      title: 'TypeScript Advanced Types',
      notes: `Deep dive into TypeScript's advanced type system features.

Union Types:
type Status = 'pending' | 'success' | 'error'

Intersection Types:
type Employee = Person & Worker

Generics:
function identity<T>(arg: T): T { return arg }

Utility Types:
- Partial<T>: Makes all properties optional
- Required<T>: Makes all properties required
- Pick<T, K>: Select specific properties
- Omit<T, K>: Exclude specific properties
- Record<K, T>: Object with specific keys

Type Guards:
- typeof
- instanceof
- Custom type predicates

Mapped Types:
type Readonly<T> = { readonly [P in keyof T]: T[P] }

These features make TypeScript incredibly powerful for catching errors at compile time and improving code maintainability.`,
      tags: ['typescript', 'types', 'javascript', 'programming']
    },
    {
      title: 'MongoDB Aggregation Pipeline',
      notes: `Learned MongoDB aggregation framework for complex data queries.

Pipeline stages:
1. $match: Filter documents
2. $group: Group by field
3. $sort: Sort results
4. $project: Select fields
5. $lookup: Join collections
6. $unwind: Deconstruct arrays

Example:
db.orders.aggregate([
  { $match: { status: 'completed' } },
  { $group: { _id: '$userId', total: { $sum: '$amount' } } },
  { $sort: { total: -1 } },
  { $limit: 10 }
])

Use cases:
- Analytics and reporting
- Data transformation
- Complex queries
- Performance optimization

Operators:
- $sum, $avg, $min, $max
- $push, $addToSet
- $first, $last

The aggregation pipeline is much more powerful than simple find() queries and can replace complex application logic.`,
      tags: ['mongodb', 'database', 'aggregation', 'queries']
    }
  ]

  // Create sessions and neurobullets
  console.log('Creating sample sessions and neurobullets...\n')
  
  for (const sessionData of sampleSessions) {
    try {
      console.log(`Creating: ${sessionData.title}`)
      
      const session = await sessionsService.create({
        title: sessionData.title,
        notes: sessionData.notes,
        createdBy: demoUser._id.toString()
      })

      // Create sample neurobullets for each session
      const bullets = generateNeurobullets(sessionData)
      await neurobulletsService.createMany(session._id.toString(), bullets)
      
      console.log(`  ✅ Created with ${bullets.length} neurobullets`)
    } catch (error) {
      console.log(`  ⚠️  Skipped (may already exist)`)
    }
  }

  console.log('\n✅ Sample data seeded successfully!\n')
  console.log('📝 Demo Account:')
  console.log('   Email: demo@example.com')
  console.log('   Password: demo123\n')
  console.log('🌐 Login at: http://localhost:5173/login\n')

  await app.close()
}

function generateNeurobullets(sessionData: any) {
  const bullets = []
  
  // Extract key points from notes
  const lines = sessionData.notes.split('\n').filter((l: string) => l.trim())
  
  // Create 3-5 neurobullets based on content
  if (sessionData.title.includes('React')) {
    bullets.push(
      {
        title: 'React Hooks Overview',
        contextSummary: 'React Hooks are functions that enable functional components to use state and lifecycle features previously only available in class components.',
        decision: 'Use hooks for all new React components to write cleaner, more maintainable code.',
        tags: ['react', 'hooks', 'best-practice']
      },
      {
        title: 'useState for State Management',
        contextSummary: 'The useState hook allows functional components to maintain internal state. It returns a state value and a function to update it.',
        decision: 'Use useState for component-level state that needs to trigger re-renders.',
        tags: ['react', 'useState', 'state']
      },
      {
        title: 'useEffect for Side Effects',
        contextSummary: 'useEffect handles side effects like API calls, subscriptions, and DOM manipulation. The dependency array controls when effects run.',
        decision: 'Always specify dependencies to avoid infinite loops and unnecessary re-renders.',
        tags: ['react', 'useEffect', 'side-effects']
      }
    )
  } else if (sessionData.title.includes('Docker')) {
    bullets.push(
      {
        title: 'Docker Containerization Benefits',
        contextSummary: 'Docker containers package applications with all dependencies, ensuring consistency across development, testing, and production environments.',
        decision: 'Use Docker for all projects to eliminate environment-specific issues and simplify deployment.',
        tags: ['docker', 'containers', 'deployment']
      },
      {
        title: 'Dockerfile Best Practices',
        contextSummary: 'Dockerfiles define how to build container images. Layer caching and multi-stage builds optimize image size and build speed.',
        decision: 'Order Dockerfile instructions from least to most frequently changing for better caching.',
        tags: ['docker', 'dockerfile', 'optimization']
      },
      {
        title: 'Docker Compose for Multi-Container Apps',
        contextSummary: 'Docker Compose orchestrates multiple containers, defining services, networks, and volumes in a single YAML file.',
        decision: 'Use Docker Compose for local development with multiple services (app, database, cache).',
        tags: ['docker', 'docker-compose', 'orchestration']
      }
    )
  } else {
    // Generic neurobullets for other topics
    bullets.push(
      {
        title: `Key Concepts: ${sessionData.title}`,
        contextSummary: sessionData.notes.substring(0, 200) + '...',
        decision: 'Apply these concepts in upcoming projects to reinforce learning.',
        tags: sessionData.tags.slice(0, 3)
      },
      {
        title: `Best Practices: ${sessionData.title.split(' ').slice(0, 3).join(' ')}`,
        contextSummary: 'Following established best practices ensures code quality, maintainability, and team collaboration.',
        decision: 'Document and share these practices with the team.',
        tags: [...sessionData.tags.slice(0, 2), 'best-practice']
      }
    )
  }

  return bullets
}

bootstrap().catch(console.error)
