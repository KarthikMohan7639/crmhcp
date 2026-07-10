import json
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any
from langchain_core.messages import HumanMessage
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from .agent.graph import agent_app
from .core.database import SessionLocal, engine
from .models.interaction import Base, Interaction

# Create tables if they don't exist
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI-First CRM HCP Module", version="1.0.0")

# CORS middleware to allow frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Update for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class ChatRequest(BaseModel):
    message: str

@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    """
    Endpoint for the conversational interface.
    Streams back responses from the LangGraph agent.
    """
    async def generate_response():
        messages = [HumanMessage(content=request.message)]
        # We use astream_events to get granular updates (e.g. tool execution)
        async for event in agent_app.astream_events({"messages": messages}, version="v1"):
            kind = event["event"]
            if kind == "on_chat_model_stream":
                content = event["data"]["chunk"].content
                if content:
                    yield f"data: {json.dumps({'type': 'token', 'content': content})}\n\n"
            elif kind == "on_tool_start":
                yield f"data: {json.dumps({'type': 'tool_start', 'tool': event['name']})}\n\n"
            elif kind == "on_tool_end":
                yield f"data: {json.dumps({'type': 'tool_end', 'tool': event['name']})}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(generate_response(), media_type="text/event-stream")

@app.get("/api/interactions")
def get_interactions(db: Session = Depends(get_db)):
    """Returns a list of all logged interactions."""
    interactions = db.query(Interaction).all()
    return interactions

class InteractionCreate(BaseModel):
    hcp_name: str
    interaction_type: str
    date: str
    products_discussed: List[str]
    next_steps: str = ""
    notes: str = ""

@app.post("/api/interactions")
def create_interaction(interaction: InteractionCreate, db: Session = Depends(get_db)):
    """Standard CRUD endpoint to manually log an interaction."""
    new_interaction = Interaction(
        hcp_name=interaction.hcp_name,
        interaction_type=interaction.interaction_type,
        products_discussed=interaction.products_discussed,
        next_steps=interaction.next_steps,
        notes=interaction.notes,
        compliance_status="Pending"
    )
    db.add(new_interaction)
    db.commit()
    db.refresh(new_interaction)
    return new_interaction

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
