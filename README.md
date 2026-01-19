# A Song of Ice and Fire Q&A Demo

A demonstration web application showcasing EverMemOS's AI memory infrastructure capabilities through an interactive Q&A experience with "A Song of Ice and Fire" novels.

**Current Status:** Stage 1 (PoC) - Mock memory implementation with OpenAI-based retrieval

## Features

- Real-time streaming AI chat responses
- Visual display of retrieved memory excerpts in side panel
- Dark-themed modern UI
- Chat history persistence (localStorage)
- Example queries for quick start
- Token-by-token streaming with Server-Sent Events (SSE)

## Tech Stack

- **Frontend:** React 18 + TypeScript + Vite + Bun
- **Backend:** Node.js + Express + Bun
- **AI:** OpenAI GPT-3.5-turbo/GPT-4
- **Styling:** Custom CSS with dark theme

## Prerequisites

- [Bun](https://bun.sh/) (latest version)
- Node.js 18+ (for compatibility)
- OpenAI API key

## Setup & Installation

### 1. Install Dependencies

```bash
# From the project root
bun install
```

This will install dependencies for both frontend and backend using Bun workspaces.

### 2. Configure Environment Variables

**Backend:**

```bash
# Copy the example file
cp backend/.env.example backend/.env

# Edit backend/.env and add your OpenAI API key
OPENAI_API_KEY=sk-your-actual-api-key-here
OPENAI_MODEL=gpt-3.5-turbo  # or gpt-4
PORT=3001
FRONTEND_URL=http://localhost:3000
```

**Frontend:**

```bash
# Copy the example file
cp frontend/.env.example frontend/.env

# The default should work, but you can modify if needed
VITE_API_URL=http://localhost:3001
```

### 3. Start the Development Servers

**Option 1: Start both frontend and backend together (Recommended)**

```bash
bun run dev
```

**Option 2: Start separately**

```bash
# Terminal 1 - Backend
bun run dev:backend

# Terminal 2 - Frontend
bun run dev:frontend
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:3001

## Usage

1. Open http://localhost:3000 in your browser
2. You'll see a welcome message with example questions
3. Click an example query or type your own question about A Song of Ice and Fire
4. Watch as:
   - Relevant memories appear in the right panel
   - The AI streams its response token-by-token in the chat
5. Continue the conversation - chat history is preserved
6. Click "Clear" to reset the conversation

## Project Structure

```
qa-book-demo/
├── frontend/               # React frontend application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── services/      # API service layer
│   │   ├── types/         # TypeScript type definitions
│   │   ├── App.tsx        # Main App component
│   │   └── main.tsx       # Entry point
│   └── package.json
├── backend/               # Express backend server
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic services
│   │   ├── data/          # Mock data
│   │   ├── utils/         # Utility functions
│   │   └── server.ts      # Server entry point
│   └── package.json
├── package.json           # Root workspace config
└── README.md
```

## Stage 1 (PoC) Implementation Details

### Mock Memory System

The current implementation uses hardcoded novel excerpts (30 real paragraphs from the books) stored in `backend/src/data/mockMemories.ts`.

When a user asks a question:
1. The query is sent to OpenAI API to select the most relevant memories
2. 3-5 most relevant excerpts are returned
3. These memories are used as context for the LLM response

### API Endpoints

**POST /api/chat** - Main chat endpoint (SSE streaming)
- Retrieves relevant memories
- Streams AI response token-by-token
- Returns memories, tokens, and completion events

**GET /api/health** - Health check
- Checks backend, OpenAI, and memory service status

## Development Commands

```bash
# Start development servers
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

## Stage 2 Roadmap

The next stage will integrate with the real EverMemOS system:

1. Investigate EverMemOS API (localhost:8001)
2. Implement `EverMemOSService` class
3. Create novel loading CLI script
4. Add environment variable toggle between mock and real
5. Test with full novel content

See `PRD.md` for complete specifications.

## Troubleshooting

### Frontend can't connect to backend

- Verify backend is running on port 3001
- Check CORS settings in `backend/src/server.ts`
- Ensure `VITE_API_URL` in frontend/.env matches backend URL

### OpenAI API errors

- Verify your API key is valid and has credits
- Check rate limits for your OpenAI account
- Try switching to `gpt-3.5-turbo` if using `gpt-4`

### Streaming not working

- Check browser console for errors
- Verify SSE connection in Network tab
- Ensure no proxy/firewall blocking SSE

### Chat history not persisting

- Check browser localStorage is enabled
- Open DevTools → Application → Local Storage
- Look for `chat_history` key

## Contributing

This is a demo project. For production use, consider:
- Adding proper error boundaries
- Implementing retry logic
- Adding rate limiting
- Using a real database for chat history
- Adding authentication
- Optimizing bundle size
- Adding tests

## License

MIT
