import React, { useState, useEffect } from 'react';
import { Shield, Brain, Zap, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';

function App() {
  const [task, setTask] = useState(null);
  const [ws, setWs] = useState(null);

  useEffect(() => {
    const socket = new WebSocket('ws://localhost:8000/ws');
    
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'NEW_TASK') {
        setTask(data.task);
      }
    };

    setWs(socket);
    return () => socket.close();
  }, []);

  const handleAction = (status) => {
    if (ws && task) {
      ws.send(JSON.stringify({ type: 'APPROVAL', task: task, status: status }));
      setTask(null);
    }
  };

  return (
    <div className="overlay-container">
      <div className="header">
        <h1 className="title">SovereignPath</h1>
        <div className="status-badge">NPU ACTIVE</div>
      </div>

      <AnimatePresence mode="wait">
        {task ? (
          <motion.div
            key="task"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <div className="task-card">
              <div className="task-label">Reasoning Node: MoE-Sparse</div>
              <p className="task-name">{task}</p>
            </div>

            <div className="npu-stats">
              <div className="stat-item">
                <div className="stat-value">55 TOPS</div>
                <div className="stat-label">XDNA™ 2 Performance</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">BF16</div>
                <div className="stat-label">Vision Pipeline</div>
              </div>
            </div>

            <div className="button-group">
              <button className="btn btn-reject" onClick={() => handleAction('REJECTED')}>
                <X size={16} /> REJECT
              </button>
              <button className="btn btn-approve" onClick={() => handleAction('APPROVED')}>
                <Check size={16} /> APPROVE
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="idle-state"
            style={{ textAlign: 'center', padding: '40px 0' }}
          >
            <Zap color="var(--accent-color)" size={48} style={{ marginBottom: '16px' }} />
            <p style={{ color: 'var(--text-secondary)' }}>Monitoring for digital friction...</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
