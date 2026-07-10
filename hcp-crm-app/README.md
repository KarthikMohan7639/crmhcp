# AI-First CRM Healthcare Professional (HCP) Module

A prototype for an AI-First Healthcare CRM, specifically focusing on the "Log Interaction Screen" utilizing a LangGraph agent.

## Tech Stack
- **Frontend**: React.js, Redux Toolkit, Tailwind CSS, Vite
- **Backend**: Python 3.11+, FastAPI, SQLAlchemy (PostgreSQL)
- **AI Agent**: LangGraph, LangChain, Groq LLM API (`gemma2-9b-it`)
- **Database**: PostgreSQL

---

## Directory Structure

```
hcp-crm-app/
├── backend/
│   └── app/
│       ├── api/
│       ├── core/
│       │   └── database.py      # SQLAlchemy core setup
│       ├── models/
│       │   └── interaction.py   # SQLAlchemy Model
│       ├── schemas/
│       ├── services/
│       ├── agent/
│       │   ├── graph.py         # LangGraph workflow
│       │   └── tools.py         # LangChain tools for the agent
│       └── main.py              # FastAPI application
├── frontend/
│   └── src/
│       ├── components/
│       │   └── LogInteractionScreen.jsx # React Component
│       ├── redux/
│       │   ├── interactionSlice.js      # Redux Toolkit Slice
│       │   └── store.js                 # Redux Store Setup
│       ├── assets/
│       ├── App.jsx                      # App root component
│       ├── index.css                    # Tailwind CSS definitions
│       └── main.jsx                     # Entry point
└── README.md
```

---

## Setup Instructions

### 1. PostgreSQL Database Setup
1. Ensure PostgreSQL is installed and running.
2. Create a database for the application (e.g., `hcp_crm_db`):
   ```bash
   createdb hcp_crm_db
   ```
3. Update the database URL if necessary in `hcp-crm-app/backend/app/core/database.py`:
   `postgresql://postgres:postgres@localhost:5432/hcp_crm_db`

### 2. Backend Setup (FastAPI & LangGraph)
1. Navigate to the backend directory:
   ```bash
   cd hcp-crm-app/backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows use `venv\Scripts\activate`
   ```
3. Install required Python packages:
   ```bash
   pip install fastapi uvicorn sqlalchemy psycopg2-binary langchain-groq langgraph pydantic pydantic-settings langchain-core
   ```
4. Configure Groq API Token:
   Export your Groq API key in your terminal session before running the server:
   ```bash
   export GROQ_API_KEY="your_groq_api_key_here"
   ```
5. Run the FastAPI development server:
   ```bash
   python -m uvicorn app.main:app --reload
   ```
   The backend will be available at `http://localhost:8000`. It will automatically create the required database tables on startup.

### 3. Frontend Setup (React & Redux with Vite)
1. Navigate to the frontend directory:
   ```bash
   cd hcp-crm-app/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
   The frontend will be available typically at `http://localhost:5173`.

## Usage
- Open the application in your browser.
- Use the **Structured Form** toggle to manually submit a standard data-entry form.
- Use the **Agent Chat** toggle to interact with the LangGraph agent. Type unstructured notes (e.g., "Met Dr. Smith, discussed Drug X, schedule a follow-up for next Tuesday.") to see the agent parse the intent, check compliance, log it to the Postgres database, and stream real-time tool execution statuses.
