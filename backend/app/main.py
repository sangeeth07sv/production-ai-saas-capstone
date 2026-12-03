import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from .inference import route

app=FastAPI(title='Review Desk')
app.add_middleware(CORSMiddleware,allow_origins=os.getenv("FRONTEND_ORIGINS","http://localhost:3000").split(","),allow_methods=["GET","POST"],allow_headers=["Content-Type"])

class Input(BaseModel):
    text: str = Field(min_length=3,max_length=2000)

@app.get("/health")
def health():
    return {"status":"ok"}

@app.post("/analyze")
def analyze(data: Input):
    return route(data.text)

from .evaluation import evaluate

@app.get("/evaluation")
def evaluation():
    return evaluate()
