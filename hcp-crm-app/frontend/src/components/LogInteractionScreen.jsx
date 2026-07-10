import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  addChatMessage,
  updateLastMessage,
  setToolExecutionStatus,
  setAgentState
} from '../redux/interactionSlice';

const LogInteractionScreen = () => {
  const [mode, setMode] = useState('chat'); // 'form' or 'chat'
  const [chatInput, setChatInput] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    hcpName: '',
    date: '',
    interactionType: 'In-Person',
    productsDiscussed: '',
    nextSteps: ''
  });

  const dispatch = useDispatch();
  const { chatMessages, toolExecutionStatuses, agentState } = useSelector((state) => state.interaction);

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    // Simulate API call to standard CRUD endpoint
    try {
      const response = await fetch('http://localhost:8000/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hcp_name: formData.hcpName,
          date: formData.date,
          interaction_type: formData.interactionType,
          products_discussed: formData.productsDiscussed.split(',').map(s => s.trim()),
          next_steps: formData.nextSteps
        })
      });
      if (response.ok) {
        alert('Interaction logged successfully via form!');
        setFormData({ hcpName: '', date: '', interactionType: 'In-Person', productsDiscussed: '', nextSteps: '' });
      }
    } catch (err) {
      console.error('Error logging interaction:', err);
    }
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage = chatInput;
    setChatInput('');
    dispatch(addChatMessage({ role: 'user', content: userMessage }));
    dispatch(setAgentState('processing'));

    // Start streaming from backend
    try {
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage })
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');

      dispatch(addChatMessage({ role: 'agent', content: '' }));

      let done = false;
      let buffer = '';
      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          // Keep the last incomplete line in the buffer
          buffer = lines.pop();

          for (const line of lines) {
            if (line.trim().startsWith('data: ')) {
              const dataStr = line.trim().slice(6);
              if (dataStr === '[DONE]') break;

              try {
                const data = JSON.parse(dataStr);
                if (data.type === 'token') {
                  dispatch(updateLastMessage(data.content));
                } else if (data.type === 'tool_start') {
                  dispatch(setToolExecutionStatus({ toolName: data.tool, status: 'running' }));
                } else if (data.type === 'tool_end') {
                  dispatch(setToolExecutionStatus({ toolName: data.tool, status: 'completed' }));
                }
              } catch (e) {
                console.warn('Error parsing stream data', e);
              }
            }
          }
        }
      }
      dispatch(setAgentState('idle'));
    } catch (err) {
      console.error('Chat error:', err);
      dispatch(setAgentState('idle'));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans" style={{ fontFamily: 'Inter, sans-serif' }}>
      <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-semibold text-blue-800">HCP Interaction Log</h1>
        <div className="flex space-x-2 bg-gray-200 rounded-lg p-1">
          <button
            className={`px-4 py-1 rounded-md text-sm font-medium transition-colors ${mode === 'chat' ? 'bg-white shadow' : 'text-gray-600 hover:text-gray-800'}`}
            onClick={() => setMode('chat')}
          >
            Agent Chat
          </button>
          <button
            className={`px-4 py-1 rounded-md text-sm font-medium transition-colors ${mode === 'form' ? 'bg-white shadow' : 'text-gray-600 hover:text-gray-800'}`}
            onClick={() => setMode('form')}
          >
            Structured Form
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 mt-4 bg-white rounded-xl shadow-sm border border-gray-100 min-h-[70vh] flex flex-col">
        {mode === 'form' ? (
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <h2 className="text-lg font-medium border-b pb-2 mb-4">Manual Log Entry</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">HCP Name</label>
                <input required type="text" name="hcpName" value={formData.hcpName} onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Date</label>
                <input required type="date" name="date" value={formData.date} onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Interaction Type</label>
                <select name="interactionType" value={formData.interactionType} onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-blue-500 focus:border-blue-500">
                  <option>In-Person</option>
                  <option>Virtual</option>
                  <option>Email</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Products Discussed (comma separated)</label>
                <input type="text" name="productsDiscussed" value={formData.productsDiscussed} onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Next Steps</label>
              <textarea name="nextSteps" value={formData.nextSteps} onChange={handleFormChange} rows="3" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-blue-500 focus:border-blue-500"></textarea>
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">Save Interaction</button>
          </form>
        ) : (
          <div className="flex flex-col h-full flex-grow">
            <div className="flex-grow overflow-y-auto p-4 space-y-4 mb-4 border rounded-lg bg-gray-50 h-[50vh]">
              {chatMessages.length === 0 && (
                <div className="text-center text-gray-500 mt-10">
                  <p>Type your notes below to let the AI agent log the interaction.</p>
                  <p className="text-sm mt-2">Example: "Met Dr. Smith today, discussed Drug X, she wants samples and a follow-up next Tuesday."</p>
                </div>
              )}
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-lg ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white border text-gray-800 rounded-bl-none shadow-sm'}`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}

              {/* Tool Execution Logs */}
              {Object.entries(toolExecutionStatuses).map(([tool, status]) => (
                <div key={tool} className="flex justify-start text-xs text-gray-500">
                  <span className="bg-gray-200 px-2 py-1 rounded">
                    [Tool: {tool}] {status === 'running' ? 'Executing...' : 'Completed ✓'}
                  </span>
                </div>
              ))}

              {agentState === 'processing' && (
                <div className="flex justify-start">
                  <div className="bg-gray-200 animate-pulse w-12 h-6 rounded-full flex items-center justify-center">
                    <span className="flex space-x-1">
                      <span className="w-1.5 h-1.5 bg-gray-500 rounded-full"></span>
                      <span className="w-1.5 h-1.5 bg-gray-500 rounded-full"></span>
                      <span className="w-1.5 h-1.5 bg-gray-500 rounded-full"></span>
                    </span>
                  </div>
                </div>
              )}
            </div>
            <form onSubmit={handleChatSubmit} className="flex space-x-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Paste or type interaction notes here..."
                className="flex-grow p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                disabled={agentState !== 'idle'}
              />
              <button
                type="submit"
                disabled={agentState !== 'idle' || !chatInput.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Send
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};

export default LogInteractionScreen;
