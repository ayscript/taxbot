# RAG Chatbot with PDF Support

A full-stack AI chatbot application with Retrieval-Augmented Generation (RAG) capabilities. Upload PDFs, ask questions, and get AI-powered answers based on your documents.

## Features

- 🤖 ChatGPT-style interface with chat history
- 📄 PDF upload and processing
- 🧠 Vector embeddings with ChromaDB
- 🔍 Semantic search for document retrieval
- 💬 Real-time streaming responses
- 📚 Document management

## Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **AI SDK v5** - Vercel AI SDK for streaming chat
- **Tailwind CSS v4** - Styling
- **shadcn/ui** - UI components

### Backend
- **FastAPI** - Python web framework
- **ChromaDB** - Vector database
- **PyPDF2** - PDF text extraction
- **Sentence Transformers** - Local embeddings (fallback)
- **OpenAI API** - Embeddings and LLM (optional)

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.8+
- OpenAI API key (optional, uses Vercel AI Gateway by default)

### 1. Setup Backend

```bash
cd backend
python setup.py
```

This will install dependencies and create necessary directories.

### 2. Set Environment Variables

```bash
# Optional: For production-grade embeddings
export OPENAI_API_KEY=your_openai_api_key_here
```

### 3. Start Backend Server

```bash
cd backend
python main.py
```

The API will be available at `http://localhost:8000`

### 4. Start Frontend

In a new terminal:

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:3000`

## Usage

1. **Upload PDFs**: Click "Upload PDF" in the sidebar to add documents
2. **View Documents**: Click "Documents" to see all uploaded files
3. **Ask Questions**: Type questions about your documents in the chat
4. **Get Answers**: The AI will search your documents and provide contextual answers

## API Endpoints

### Backend (FastAPI - Port 8000)

- `GET /` - API status and info
- `GET /health` - Health check
- `POST /upload-pdf` - Upload and process PDF
- `POST /chat` - Chat with RAG context
- `GET /documents` - List all documents
- `DELETE /documents/{doc_id}` - Delete a document

### Frontend (Next.js - Port 3000)

- `/` - Main chat interface
- `/api/chat` - Streaming chat endpoint
- `/api/upload-pdf` - PDF upload proxy
- `/api/documents` - Documents API proxy

## Architecture

```
┌─────────────────┐
│   Next.js App   │
│   (Frontend)    │
└────────┬────────┘
         │
    ┌────▼─────┐
    │ API Routes│
    └────┬─────┘
         │
    ┌────▼─────────┐
    │   FastAPI    │
    │   (Backend)  │
    └────┬─────────┘
         │
    ┌────▼─────────┐
    │   ChromaDB   │
    │   (Vectors)  │
    └──────────────┘
```

## Customization

### Change Embedding Model

Edit `backend/embeddings.py`:

```python
# Use a different local model
self.local_model = SentenceTransformer('all-mpnet-base-v2')
```

### Adjust Chunk Size

Edit `backend/main.py`:

```python
chunks = chunk_text(text, chunk_size=1500, overlap=300)
```

### Change LLM Model

Edit `app/api/chat/route.ts`:

```typescript
const result = streamText({
  model: "anthropic/claude-sonnet-4.5", // or any other model
  // ...
})
```

## Deployment

### Deploy Frontend to Vercel

```bash
vercel deploy
```

### Deploy Backend

You can deploy the FastAPI backend to:
- Railway
- Render
- AWS Lambda (with Mangum)
- Google Cloud Run
- Your own server

Update the API URLs in the Next.js API routes to point to your deployed backend.

## Troubleshooting

### Backend won't start
- Check Python version: `python --version` (need 3.8+)
- Install dependencies: `pip install -r backend/requirements.txt`
- Check port 8000 is available

### Frontend can't connect to backend
- Ensure backend is running on port 8000
- Check CORS settings in `backend/main.py`
- Verify API routes in `app/api/*/route.ts`

### PDF upload fails
- Check file is a valid PDF
- Ensure PDF contains extractable text (not just images)
- Check backend logs for errors

## License

MIT
