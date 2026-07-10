from langchain_core.tools import tool
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
import json
from ..core.database import SessionLocal
from ..models.interaction import Interaction

class LogInteractionInput(BaseModel):
    notes: str = Field(description="Unstructured notes from the interaction")
    hcp_name: str = Field(description="Name of the HCP")
    interaction_type: str = Field(description="Type of interaction: In-Person, Virtual, Email", default="In-Person")
    products_discussed: List[str] = Field(description="List of products discussed", default=[])

@tool("log_interaction", args_schema=LogInteractionInput)
def log_interaction(notes: str, hcp_name: str, interaction_type: str, products_discussed: List[str]) -> str:
    """Captures unstructured text and saves it to the database."""
    db = SessionLocal()
    try:
        new_interaction = Interaction(
            hcp_name=hcp_name,
            notes=notes,
            interaction_type=interaction_type,
            products_discussed=products_discussed,
            compliance_status="Pending"
        )
        db.add(new_interaction)
        db.commit()
        db.refresh(new_interaction)
        return f"Interaction logged successfully with ID {new_interaction.id} for {hcp_name}."
    finally:
        db.close()

class EditInteractionInput(BaseModel):
    interaction_id: int = Field(description="ID of the interaction to edit")
    delta_payload: Dict[str, Any] = Field(description="Dictionary of fields to update")

@tool("edit_interaction", args_schema=EditInteractionInput)
def edit_interaction(interaction_id: int, delta_payload: Dict[str, Any]) -> str:
    """Modifies existing logged interaction data using an ID and a delta payload."""
    db = SessionLocal()
    try:
        interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        if interaction:
            for key, value in delta_payload.items():
                if hasattr(interaction, key):
                    setattr(interaction, key, value)
            db.commit()
            return f"Interaction {interaction_id} updated successfully."
        return f"Interaction {interaction_id} not found."
    finally:
        db.close()

class SearchHCPInput(BaseModel):
    hcp_name: str = Field(description="Name of the HCP to search")

@tool("search_hcp_profile", args_schema=SearchHCPInput)
def search_hcp_profile(hcp_name: str) -> str:
    """Queries the DB to retrieve an HCP’s past interaction history, preferences, and metrics."""
    # Since we only have Interaction model setup, we will mock HCP profile part for now
    # In a full app, there would be an HCP model
    return json.dumps({
        "hcp_name": hcp_name,
        "specialty": "Cardiology",
        "preferences": "Prefers email follow-ups. Needs samples.",
        "prescription_metrics": "High prescriber of Drug X"
    })

class ScheduleFollowUpInput(BaseModel):
    hcp_name: str = Field(description="Name of the HCP")
    date: str = Field(description="Future date for the follow-up (e.g., 'Next Tuesday', 'YYYY-MM-DD')")
    task_description: str = Field(description="Description of the follow-up task")

@tool("schedule_follow_up", args_schema=ScheduleFollowUpInput)
def schedule_follow_up(hcp_name: str, date: str, task_description: str) -> str:
    """Automatically extracts a future date/task from the interaction text and schedules a calendar follow-up task."""
    # For now, return a mock success message, as we only scaffolded the interaction table.
    return f"Follow-up scheduled for {hcp_name} on {date}: {task_description}."

class ComplianceCheckInput(BaseModel):
    notes: str = Field(description="Interaction notes to check for compliance")

@tool("compliance_check", args_schema=ComplianceCheckInput)
def compliance_check(notes: str) -> str:
    """Scans interaction notes against pharma compliance guidelines."""
    notes_lower = notes.lower()
    if "bribe" in notes_lower or "gift" in notes_lower or "off-label" in notes_lower:
        return "Compliance Flag: Potential violation detected (unauthorized claims or gifting)."
    return "Compliance Check Passed: No obvious violations found."

# List of tools to be used by the agent
tools = [
    log_interaction,
    edit_interaction,
    search_hcp_profile,
    schedule_follow_up,
    compliance_check
]
