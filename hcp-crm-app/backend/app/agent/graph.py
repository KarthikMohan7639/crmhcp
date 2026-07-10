import os
from typing import Annotated, TypedDict, Sequence
from langchain_core.messages import BaseMessage, HumanMessage
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode, tools_condition
from langchain_groq import ChatGroq
from .tools import tools

class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], add_messages]

def create_agent_graph():
    # Initialize the LLM (ensure GROQ_API_KEY is in env)
    # Using gemma2-9b-it as requested, fallback to llama-3.3-70b-versatile could be configured
    llm = ChatGroq(model="gemma2-9b-it", temperature=0)

    # Bind tools to the LLM
    llm_with_tools = llm.bind_tools(tools)

    # Define the core agent node
    def agent_node(state: AgentState):
        messages = state["messages"]
        response = llm_with_tools.invoke(messages)
        return {"messages": [response]}

    # Define the graph
    workflow = StateGraph(AgentState)

    # Add nodes
    workflow.add_node("agent", agent_node)

    # ToolNode handles executing the tools and returning ToolMessages
    tool_node = ToolNode(tools)
    workflow.add_node("tools", tool_node)

    # Add edges
    workflow.add_edge(START, "agent")

    # Determine next step after agent: if tool call, go to tools; otherwise END
    workflow.add_conditional_edges(
        "agent",
        tools_condition,
    )

    # After tools are executed, return to the agent
    workflow.add_edge("tools", "agent")

    # Compile the graph
    app = workflow.compile()

    return app

# The compiled graph instance
agent_app = create_agent_graph()
