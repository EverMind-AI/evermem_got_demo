# Product Requirements Document: A Song of Ice and Fire Q&A Demo

## Executive Summary

A demonstration web application showcasing EverMemOS's AI memory infrastructure capabilities through an interactive Q&A experience with "A Song of Ice and Fire" novels. Users can ask questions about the books and receive AI-generated responses backed by relevant novel excerpts retrieved from the memory system.

**Key Value Proposition:** Unlike traditional chatbots, this app visually demonstrates memory retrieval by displaying the actual novel excerpts used to generate each response, showcasing EverMemOS's semantic search capabilities.

---

## Project Scope

### In Scope
- Web-based chat interface for novel Q&A
- Real-time streaming AI responses
- Visual display of retrieved memory excerpts
- Two-stage development: PoC with mocks, then EverMemOS integration
- Dark-themed modern UI
- Novel loading script (Stage 2)

### Out of Scope
- User authentication/login
- Multi-user support
- Persistent backend storage
- Mobile native apps
- Multiple novel support (focus on A Song of Ice and Fire)
- Advanced analytics or usage tracking

---

## Development Stages

### Stage 1: Proof of Concept (PoC)
**Objective:** Build and validate the complete UI/UX, chat flow, and streaming architecture with mock data.

**Deliverables:**
- Fully functional chat interface with streaming responses
- Side panel memory display
- Mock memory retrieval using OpenAI API to search against hardcoded novel excerpts
- Abstract memory service interface for easy Stage 2 integration
- All UI features (clear chat, example queries, copy responses)
- Error handling for OpenAI API
- localStorage-based chat history

**Mock Data Approach:**
- Hardcode 20-30 real novel excerpts (paragraphs) from A Song of Ice and Fire in backend
- Include chapter metadata (book title, chapter name/number)
- Use OpenAI embeddings or GPT to select most relevant excerpts based on user query
- Return 3-5 most relevant memories per query

**Success Criteria:**
- Chat experience feels responsive and natural
- Memory display clearly shows relevant excerpts
- Streaming works smoothly
- UI is polished and demo-ready

### Stage 2: EverMemOS Integration
**Objective:** Replace mock system with real EverMemOS integration and load complete novels.

**Deliverables:**
- Integration with EverMemOS API (localhost:8001)
- Novel loading CLI script
- Paragraph-based chunking with chapter metadata
- Memory service implementation using real EverMemOS endpoints
- Health check for EverMemOS availability
- Clear memories endpoint

**Integration Requirements:**
- Investigate EverMemOS API documentation
- Implement retrieval queries to EverMemOS
- Handle EverMemOS-specific error cases
- Optimize chunk size and retrieval parameters

**Success Criteria:**
- Successfully load full A Song of Ice and Fire novels to EverMemOS
- Retrieve semantically relevant memories based on queries
- Seamless swap from mock to real implementation
- No degradation in UI/UX performance

---

## Technical Architecture

### Tech Stack

**Frontend:**
- React 18+ with TypeScript
- Bun as runtime and package manager
- Modern dark theme with blue/purple accents

**Backend:**
- Node.js with Bun runtime
- Express or similar lightweight framework
- Server-Sent Events (SSE) for streaming

**External Services:**
- OpenAI GPT-4/GPT-3.5 API for response generation
- EverMemOS (localhost:8001) - Stage 2 only

**Development Tools:**
- TypeScript for type safety
- ESLint/Prettier for code quality
- Single start script to run both frontend and backend

### Project Structure (Monorepo)

```
qa-book-demo/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatInterface.tsx
│   │   │   ├── MessageList.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   ├── MemoryPanel.tsx
│   │   │   └── ExampleQueries.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── hooks/
│   │   │   └── useChat.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── tsconfig.json
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── chat.ts
│   │   │   └── health.ts
│   │   ├── services/
│   │   │   ├── IMemoryService.ts (interface)
│   │   │   ├── MockMemoryService.ts (Stage 1)
│   │   │   ├── EverMemOSService.ts (Stage 2)
│   │   │   └── OpenAIService.ts
│   │   ├── data/
│   │   │   └── mockMemories.ts (Stage 1)
│   │   ├── utils/
│   │   │   └── logger.ts
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
├── scripts/ (Stage 2)
│   └── load-novel.ts
├── package.json (root)
└── README.md
```

### System Architecture

```
User Browser
    ↓
┌─────────────────────────────────────┐
│  Frontend (React + TypeScript)      │
│  - Chat Interface                   │
│  - Memory Side Panel                │
│  - SSE Client                       │
└─────────────────────────────────────┘
    ↓ HTTP/SSE
┌─────────────────────────────────────┐
│  Backend (Node + Bun)               │
│                                     │
│  ┌─────────────────────────────┐   │
│  │  Chat Route                 │   │
│  │  1. Receive user query      │   │
│  │  2. Call Memory Service     │   │
│  │  3. Get relevant memories   │   │
│  │  4. Build OpenAI prompt     │   │
│  │  5. Stream response         │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │  Memory Service (Interface) │   │
│  │  - Stage 1: Mock impl       │   │
│  │  - Stage 2: EverMemOS impl  │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘
    ↓                    ↓
OpenAI API          EverMemOS
(GPT-4)            (localhost:8001)
                    [Stage 2 only]
```

---

## Data Flow

### Chat Message Flow

1. **User Input**
   - User types query in chat input
   - Input disabled while processing
   - Frontend sends POST to `/api/chat`

2. **Memory Retrieval**
   - Backend calls Memory Service (Mock or EverMemOS)
   - **Stage 1:** OpenAI searches mock memory array for relevant excerpts
   - **Stage 2:** Query EverMemOS for semantically relevant chunks
   - Retrieve 3-5 most relevant memories
   - Send memories to frontend immediately via SSE

3. **Frontend Memory Display**
   - Show loading state in side panel
   - Display memories when received (before LLM response)
   - Each memory shows:
     - Full paragraph text
     - Chapter metadata (book title, chapter number/name)
   - Replace previous memories completely

4. **LLM Response Generation**
   - Backend builds OpenAI prompt with:
     - System prompt defining agent role
     - Sliding window of chat history (token-based limit ~4000 tokens)
     - Retrieved memories as context
     - Current user query
   - Stream response using OpenAI's streaming API
   - Send tokens to frontend via SSE

5. **Frontend Response Display**
   - Display tokens in real-time (token-by-token)
   - Show typing indicator while streaming
   - Save to localStorage when complete

6. **Chat History Management**
   - Frontend stores full conversation in localStorage
   - Backend maintains sliding window (last N messages that fit in ~4000 tokens)
   - No backend persistence (demo only)

### Memory Service Interface

```typescript
interface IMemoryService {
  // Retrieve relevant memories for a query
  retrieveMemories(query: string, limit?: number): Promise<Memory[]>;

  // Health check
  isAvailable(): Promise<boolean>;

  // Stage 2: Clear all memories
  clearMemories?(): Promise<void>;
}

interface Memory {
  id: string;
  content: string;  // Full paragraph text
  metadata: {
    bookTitle: string;
    chapterNumber?: number;
    chapterName?: string;
  };
  relevanceScore?: number; // Optional, from EverMemOS
}
```

---

## User Interface Design

### Layout

```
┌────────────────────────────────────────────────────────────────┐
│  A Song of Ice and Fire Q&A                         [Clear]    │
├─────────────────────────────────┬──────────────────────────────┤
│                                 │  RETRIEVED MEMORIES          │
│  Welcome Message                │                              │
│  "Ask me anything about..."     │  [Loading state initially]   │
│                                 │                              │
│  Example Queries (clickable):   │                              │
│  • "How did Ned Stark die?"     │                              │
│  • "What happened at the..."    │                              │
│                                 │                              │
│ ┌─────────────────────────────┐ │                              │
│ │ User: How did Ned...        │ │ ┌──────────────────────────┐ │
│ └─────────────────────────────┘ │ │ Chapter 3: Eddard        │ │
│                                 │ │ A Game of Thrones        │ │
│ ┌─────────────────────────────┐ │ │                          │ │
│ │ Assistant: Ned Stark was... │ │ │ [Full paragraph text...] │ │
│ │                 [Copy]      │ │ │                          │ │
│ └─────────────────────────────┘ │ └──────────────────────────┘ │
│                                 │                              │
│                                 │ ┌──────────────────────────┐ │
│                                 │ │ Chapter 5: Jon           │ │
│                                 │ │ [Another memory...]      │ │
│                                 │ └──────────────────────────┘ │
│                                 │                              │
├─────────────────────────────────┴──────────────────────────────┤
│  [Auto-resizing textarea...                          ] [Send]  │
└────────────────────────────────────────────────────────────────┘
```

### Theme Specifications

**Dark Theme (Modern):**
- Background: Dark gray/black (#1a1a1a, #0d1117)
- Surface: Slightly lighter gray (#242424, #161b22)
- Text: High contrast white/light gray (#e6e6e6, #c9d1d9)
- Accents: Blue/purple (#3b82f6, #8b5cf6)
- Borders: Subtle gray (#333333)

**Component Styling:**
- Chat messages: Rounded corners, subtle shadows
- Memory cards: Bordered cards with clear separation
- Buttons: Modern flat design with hover states
- Scrollbars: Custom styled, minimal

### Responsive Behavior
- Desktop-first design
- Side panel: 35% width on desktop, collapsible on mobile
- Chat: 65% width on desktop, full width on mobile
- Minimum supported width: 768px

---

## API Specifications

### Backend Endpoints

#### 1. POST /api/chat (SSE Endpoint)

**Purpose:** Main chat endpoint that streams responses

**Request:**
```typescript
{
  message: string;
  conversationHistory?: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
}
```

**Response:** Server-Sent Events stream

```typescript
// Event types:
// 1. memories
data: {
  type: 'memories',
  memories: Memory[]
}

// 2. token (streamed response)
data: {
  type: 'token',
  token: string
}

// 3. done
data: {
  type: 'done'
}

// 4. error
data: {
  type: 'error',
  message: string
}
```

**Processing Steps:**
1. Validate request
2. Retrieve memories from Memory Service
3. Send memories event
4. Build OpenAI prompt with sliding window context
5. Stream tokens from OpenAI
6. Send done event
7. Log request/response, memory retrieval details

**Error Handling:**
- OpenAI API errors → Return error event with message
- Memory Service unavailable (Stage 2) → Return error event
- Invalid request → Return 400 error

#### 2. GET /api/health

**Purpose:** Check backend and dependency health

**Response:**
```typescript
{
  status: 'healthy' | 'degraded' | 'unhealthy',
  backend: 'ok',
  openai: 'ok' | 'error',
  evermemos?: 'ok' | 'error' | 'not_configured', // Stage 2
  timestamp: string
}
```

#### 3. POST /api/clear-memories (Stage 2)

**Purpose:** Clear all memories from EverMemOS

**Response:**
```typescript
{
  success: boolean,
  message: string
}
```

---

## Features & Functionality

### Core Features

#### 1. Chat Interface
- **Auto-resizing textarea:** Grows with content, max 5 lines
- **Send behavior:** Enter to send, Shift+Enter for new line
- **Disabled state:** Input disabled while waiting for response
- **Copy button:** Copy assistant responses to clipboard
- **Clear chat:** Button to reset entire conversation (localStorage)

#### 2. Memory Panel
- **Location:** Right side panel (35% width)
- **Display:** Show memories immediately before LLM response
- **Update behavior:** Replace completely on new query
- **Content:** Full paragraph text with chapter metadata
- **Loading state:** Spinner/skeleton while retrieving
- **Scroll:** Auto-scroll to show new memories

#### 3. Example Queries
- **Visibility:** Shown on initial load with welcome message
- **Behavior:** Clickable, pre-fill chat input
- **Examples:** Concrete, detailed events from the novels
  - "How did Ned Stark die and who ordered his execution?"
  - "What happened at the Red Wedding?"
  - "What is Jon Snow's true parentage?"
  - "Describe the battle at the Blackwater"

#### 4. Streaming Responses
- **Technology:** Server-Sent Events (SSE)
- **Display:** Token-by-token streaming
- **Flow:** Show memories first, then stream response
- **Indicator:** Typing/loading animation while streaming

#### 5. Chat History
- **Storage:** localStorage (frontend only)
- **Persistence:** Survives page refresh
- **Scope:** Per browser/device
- **Display:** Full conversation history in chat area

### Stage 2 Specific Features

#### 6. Novel Loading Script
- **Type:** CLI script (one-time execution)
- **Input:** Plain text file (.txt) of A Song of Ice and Fire
- **Processing:**
  - Clean formatting (normalize whitespace, line breaks)
  - Detect chapter boundaries automatically
  - Split into paragraphs
  - Extract chapter metadata (book title, chapter number/name)
- **Chunking:** Paragraph-based
- **Metadata:** Include chapter information with each chunk
- **Reload behavior:** Skip if novel already loaded
- **Execution:** `bun run scripts/load-novel.ts <path-to-novel.txt>`

---

## OpenAI Integration

### Configuration

**Model:** GPT-4 or GPT-3.5-turbo (hardcoded in backend)

**System Prompt:**
```
You are an expert on "A Song of Ice and Fire" book series by George R.R. Martin.
You have access to excerpts from the books to answer user questions accurately.

Use the provided memory excerpts to answer questions with specific details from the text.
If the memories don't contain relevant information, you may use your general knowledge
about the series to provide a helpful response.

Be concise, accurate, and cite specific events or character details when possible.
```

**Parameters:**
- `stream: true` - Enable token streaming
- `temperature: 0.3` - Low temperature for factual accuracy
- `max_tokens: 500` - Limit response length
- No user-configurable settings (hardcoded)

### Context Window Management

**Sliding Window Approach:**
- Calculate token count for each message in history
- Include as many recent messages as fit within ~4000 token budget
- Always include: System prompt + Retrieved memories + Current query
- Remaining budget: Chat history (most recent first)

**Prompt Structure:**
```
[System Prompt]

Retrieved Memories:
Memory 1: [Chapter: X] [Content...]
Memory 2: [Chapter: Y] [Content...]
...

Conversation History:
User: [Previous question]
Assistant: [Previous answer]
...

Current Query:
User: [Current question]
```

---

## Error Handling

### Stage 1 Errors

| Error Scenario | User-Facing Behavior | Backend Handling |
|----------------|---------------------|------------------|
| OpenAI API Error | Show error message in chat: "Unable to generate response. Please try again." | Log full error, return error event |
| OpenAI Rate Limit | Show: "Service temporarily busy. Please wait and try again." | Log rate limit error, return error event |
| OpenAI Timeout | Show: "Request timed out. Please try again." | Log timeout, return error event |
| Invalid Request | Show: "Invalid request. Please try again." | Return 400 error |
| Network Error | Show: "Connection lost. Please check your internet." | Client-side error handling |
| No Memories Found | Continue normally, use general knowledge | Log that 0 memories returned, proceed with LLM |

### Stage 2 Additional Errors

| Error Scenario | User-Facing Behavior | Backend Handling |
|----------------|---------------------|------------------|
| EverMemOS Unavailable | Show: "Memory system unavailable. Please ensure EverMemOS is running." | Check health endpoint, log error |
| Novel Not Loaded | Show: "Novel content not found. Please run the loading script." | Check if any memories exist, return helpful error |
| Memory Retrieval Error | Fallback to empty memories, continue with LLM | Log error, return empty array |

### Error Recovery

- **Retry Logic:** No automatic retries (user manually retries)
- **Graceful Degradation:** If memories fail, continue with LLM general knowledge
- **User Communication:** Clear, actionable error messages
- **Logging:** All errors logged with timestamps and context

---

## Non-Functional Requirements

### Performance

- **Response Time:**
  - Memory retrieval: < 1 second (Stage 1), < 2 seconds (Stage 2)
  - First token: < 2 seconds after memories displayed
  - Full response: < 10 seconds for typical queries

- **Streaming:**
  - Smooth token-by-token display (no buffering lag)
  - SSE connection maintained throughout response

- **Frontend:**
  - Initial load: < 2 seconds
  - Interactions: < 100ms response time

### Scalability

- **Stage 1:** Single user, local development only
- **Stage 2:** Single user, demo purposes
- Not designed for production multi-user load

### Security

- **API Keys:**
  - OpenAI API key stored in backend environment variable
  - Never exposed to frontend

- **Input Validation:**
  - Sanitize user input before processing
  - Limit message length (e.g., 1000 characters)
  - Rate limiting: Not required for demo

- **CORS:**
  - Backend only accepts requests from frontend origin
  - Stage 1: localhost:3000 (or configured port)

### Reliability

- **Availability:** Best effort (demo only)
- **Data Loss:** Acceptable (no backend persistence)
- **Error Recovery:** User-initiated retry

---

## Logging & Monitoring

### Logging Requirements

**Backend Logs:**
- All API requests/responses (timestamp, endpoint, status)
- Memory retrieval details (query, number of memories, retrieval time)
- OpenAI API calls (tokens used, response time, errors)
- Error logs with full stack traces
- EverMemOS interactions (Stage 2)

**Log Format:**
```
[TIMESTAMP] [LEVEL] [COMPONENT] Message
2024-01-17T10:30:45.123Z INFO ChatRoute User query received: "How did..."
2024-01-17T10:30:45.456Z INFO MemoryService Retrieved 4 memories in 234ms
2024-01-17T10:30:47.890Z INFO OpenAIService Streaming response started
2024-01-17T10:30:52.123Z INFO OpenAIService Response complete: 156 tokens
```

**Log Levels:**
- INFO: Normal operations
- WARN: Degraded state (e.g., no memories found)
- ERROR: Failures requiring attention

### Monitoring (Optional)

- Console logging sufficient for Stage 1
- Consider structured logging (JSON) for Stage 2
- No external monitoring services required

---

## Development Workflow

### Setup & Installation

**Prerequisites:**
- Bun installed (latest version)
- Node.js 18+ (for compatibility)
- OpenAI API key
- Stage 2: EverMemOS running on localhost:8001

**Initial Setup:**
```bash
# Clone/navigate to project
cd qa-book-demo

# Install dependencies (root + frontend + backend)
bun install

# Set environment variables
cp .env.example .env
# Edit .env: Add OPENAI_API_KEY

# Start development servers
bun run dev
```

**Development Commands:**
```bash
# Start both frontend and backend
bun run dev

# Start frontend only
bun run dev:frontend

# Start backend only
bun run dev:backend

# Type checking
bun run type-check

# Linting
bun run lint

# Build for production
bun run build
```

### Environment Variables

**Backend (.env):**
```bash
# OpenAI Configuration
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4  # or gpt-3.5-turbo

# Server Configuration
PORT=3001
FRONTEND_URL=http://localhost:3000

# Stage 2: EverMemOS Configuration
EVERMEMOS_URL=http://localhost:8001
USE_MOCK_MEMORY=true  # Toggle between mock and real
```

**Frontend (.env):**
```bash
VITE_API_URL=http://localhost:3001
```

### Testing Strategy

**Manual Testing Priority:**
- Chat flow (send message, receive response)
- Memory display (correct content, metadata)
- Streaming (smooth token display)
- Error scenarios (API errors, no memories)
- UI interactions (clear chat, copy, examples)
- localStorage persistence
- Responsive layout

**Optional Unit Tests:**
- Memory service interface implementation
- Token counting for sliding window
- Mock memory search logic (Stage 1)

### Deployment (Optional)

Not required for demo, but if needed:
- Frontend: Deploy to Vercel/Netlify
- Backend: Deploy to Railway/Render with environment variables
- EverMemOS: Ensure accessible from backend (local or VPN)

---

## Stage Transition Plan

### Completing Stage 1 → Stage 2

**Verification Checklist:**
- [ ] Chat interface fully functional with streaming
- [ ] Memory panel displays mock memories correctly
- [ ] All UI features working (clear, copy, examples)
- [ ] Error handling tested for OpenAI errors
- [ ] localStorage persistence working
- [ ] Code is clean, typed, and documented
- [ ] Memory service interface is well-defined

**Stage 2 Integration Steps:**

1. **Investigate EverMemOS API**
   - Review EverMemOS documentation (~/code/EverMemOS)
   - Identify endpoints for storage and retrieval
   - Understand request/response formats
   - Test API manually with curl/Postman

2. **Implement EverMemOSService**
   - Create class implementing IMemoryService
   - Implement retrieveMemories() using EverMemOS API
   - Implement health check
   - Implement clearMemories()

3. **Build Novel Loading Script**
   - Read plain text file
   - Parse chapter boundaries
   - Split into paragraphs
   - Call EverMemOS storage API with metadata
   - Handle errors and provide progress logging

4. **Configuration Toggle**
   - Add USE_MOCK_MEMORY environment variable
   - Update server.ts to instantiate correct service
   - Test switching between mock and real

5. **Integration Testing**
   - Load sample novel content
   - Verify retrieval quality
   - Compare mock vs real behavior
   - Adjust UI if needed based on real data

6. **Optimization**
   - Tune chunk size for optimal retrieval
   - Adjust number of memories retrieved
   - Optimize for response time

---

## Success Metrics

### Stage 1 Success Criteria
- Demo runs smoothly end-to-end
- UI is polished and professional
- Memory display clearly shows relevant context
- Streaming feels natural and responsive
- Code is maintainable with clear abstraction

### Stage 2 Success Criteria
- Successfully loads complete novels to EverMemOS
- Retrieves semantically relevant memories
- Response quality matches or exceeds mock version
- Seamless integration without UI changes
- Performance meets targets (<2s memory retrieval)

### Demo Quality Metrics
- Users understand what memories are being used
- Answers are accurate and well-grounded in text
- UI is intuitive without explanation
- Showcases EverMemOS value proposition clearly

---

## Risks & Mitigations

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| OpenAI API rate limits during demo | High | Medium | Use GPT-3.5-turbo, add retry logic, have backup key |
| EverMemOS integration complexity | High | Medium | Start with Stage 1 to validate architecture first |
| Poor memory retrieval quality | High | Low | Test with multiple query types, tune parameters |
| Streaming performance issues | Medium | Low | Test with various network conditions, add timeout handling |
| UI doesn't clearly show value | High | Low | Get feedback early in Stage 1, iterate on design |
| Novel copyright concerns | Low | Low | Demo only, not distributed publicly |

---

## Open Questions (To Resolve in Stage 2)

### EverMemOS Integration
- What are the exact API endpoints for storage and retrieval?
- What parameters does retrieval support (limit, filters, etc.)?
- How are relevance scores calculated and returned?
- What metadata fields are supported?
- Are there rate limits or performance constraints?

### Novel Processing
- Should we pre-process character names for better search?
- How to handle multi-book structure (separate or combined)?
- Optimal chunk size based on EverMemOS capabilities?
- Should we include chapter summaries as additional context?

---

## Appendix

### Example Queries for Demo

**Character-focused:**
- "Who is Jon Snow and what is his role in the Night's Watch?"
- "Describe Daenerys Targaryen's journey in Essos"
- "What is Tyrion Lannister's relationship with his family?"

**Event-focused:**
- "How did Ned Stark die and who ordered his execution?"
- "What happened at the Red Wedding?"
- "Describe the Battle of the Blackwater"
- "What was Robert's Rebellion about?"

**Location/World-building:**
- "Tell me about the Wall and the Night's Watch"
- "What is King's Landing like?"
- "Describe the Iron Throne and its significance"

**Complex/Analytical:**
- "What are the major houses competing for the Iron Throne?"
- "Explain the political situation at the start of the series"
- "What is the significance of dragons in the story?"

### Mock Memory Example (Stage 1)

```typescript
const mockMemories: Memory[] = [
  {
    id: "got-ch15-1",
    content: "The morning had dawned clear and cold, with a crispness that hinted at the end of summer. They set forth at daybreak to see a man beheaded, twenty in all, and Bran rode among them, nervous with excitement. This was the first time he had been deemed old enough to go with his lord father and his brothers to see the king's justice done.",
    metadata: {
      bookTitle: "A Game of Thrones",
      chapterNumber: 1,
      chapterName: "Bran I"
    }
  },
  {
    id: "got-ch49-2",
    content: "Ned's head was swimming. 'If I... if I did that, I would have... it would be treason.' 'Only if you betray me,' Varys said. 'And why would you do that? I am trying to save your life, Lord Eddard.'",
    metadata: {
      bookTitle: "A Game of Thrones",
      chapterNumber: 49,
      chapterName: "Eddard XIV"
    }
  }
  // ... 20-30 total examples
];
```

### Technology References

- **React:** https://react.dev/
- **TypeScript:** https://www.typescriptlang.org/
- **Bun:** https://bun.sh/
- **OpenAI API:** https://platform.openai.com/docs/api-reference
- **Server-Sent Events:** https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events
- **EverMemOS:** ~/code/EverMemOS

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2024-01-17 | Claude | Initial comprehensive PRD with two-stage approach |

---

**Next Steps:**
1. Review and approve this PRD
2. Set up project structure (monorepo)
3. Begin Stage 1 implementation
4. Conduct demo review before Stage 2
5. Investigate EverMemOS API
6. Implement Stage 2 integration
