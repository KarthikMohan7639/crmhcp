from sqlalchemy import Column, Integer, String, DateTime, Text, Boolean, JSON
from sqlalchemy.orm import declarative_base
from datetime import datetime, timezone

Base = declarative_base()

class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    hcp_name = Column(String(255), nullable=False, index=True)
    date = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    interaction_type = Column(String(50), nullable=True)  # e.g., "In-Person", "Virtual", "Email"
    products_discussed = Column(JSON, nullable=True)
    next_steps = Column(Text, nullable=True)
    compliance_status = Column(String(50), default="Pending") # "Pending", "Passed", "Flagged"
    notes = Column(Text, nullable=True) # Unstructured notes
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
