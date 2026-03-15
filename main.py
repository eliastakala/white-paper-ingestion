from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from graph import build_graph, GraphState

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_methods=["*"],
    allow_headers=["*"],
)

graph = build_graph()

@app.post("/analyze")
async def analyze_paper(file: UploadFile = File(...)):
    pdf_bytes = await file.read()
    state = GraphState(pdf_bytes=pdf_bytes)
    result = await graph.ainvoke(state)
    return result["insights"]
