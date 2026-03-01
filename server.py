from fastapi import FastAPI, WebSocket
from pydantic import BaseModel
import uvicorn
import json

app = FastAPI()

# Global state to track pending tasks, results, and WebSocket connections
pending_tasks = []
task_results = {}
active_connections = []

class TaskRequest(BaseModel):
    task: str

@app.post("/request_approval")
async def request_approval(request: TaskRequest):
    pending_tasks.append(request.task)
    task_results[request.task] = "PENDING"
    # Notify connected overlay UIs
    for connection in active_connections:
        await connection.send_text(json.dumps({"type": "NEW_TASK", "task": request.task}))
    return {"status": "requested"}

@app.get("/task_result/{task_name}")
async def get_task_result(task_name: str):
    result = task_results.get(task_name, "NOT_FOUND")
    return {"task": task_name, "result": result}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Handle approval responses from UI
            msg = json.loads(data)
            if msg["type"] == "APPROVAL":
                print(f"[Server] Task {msg['task']} {msg['status']}")
                task_results[msg["task"]] = msg["status"]
    except:
        active_connections.remove(websocket)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
