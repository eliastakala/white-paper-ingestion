from langgraph.graph import StateGraph, END
from langchain_anthropic import ChatAnthropic
from pydantic import BaseModel
import pymupdf
from models import PaperInsights


class GraphState(BaseModel):
    pdf_bytes: bytes
    extracted_text: str = ""
    insights: PaperInsights | None = None


def extract_text(state: GraphState) -> GraphState:
    doc = pymupdf.open(stream=state.pdf_bytes, filetype="pdf")
    text = "\n".join(page.get_text() for page in doc)
    return GraphState(**state.model_dump() | {"extracted_text": text})


def analyze(state: GraphState) -> GraphState:
    llm = ChatAnthropic(model="claude-sonnet-4-6")
    structured_llm = llm.with_structured_output(PaperInsights)

    prompt = f"""You are a research analyst. Extract structured insights from the following academic paper or article.
    
Be precise and faithful to what the authors actually argue — do not editorialize.

Paper text:
{state.extracted_text[:50000]}

Extract insights according to the schema."""

    insights = structured_llm.invoke(prompt)
    return GraphState(**state.model_dump() | {"insights": insights})


def build_graph():
    graph = StateGraph(GraphState)
    graph.add_node("extract_text", extract_text)
    graph.add_node("analyze", analyze)
    graph.set_entry_point("extract_text")
    graph.add_edge("extract_text", "analyze")
    graph.add_edge("analyze", END)
    return graph.compile()