import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  logs: [], // Array of saved interaction logs
  chatMessages: [], // Array of messages in the chat interface
  toolExecutionStatuses: {}, // e.g., { 'log_interaction': 'running', 'search_hcp_profile': 'completed' }
  agentState: 'idle', // 'idle', 'processing', 'streaming'
};

const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    addInteractionLog: (state, action) => {
      state.logs.push(action.payload);
    },
    setInteractionLogs: (state, action) => {
      state.logs = action.payload;
    },
    addChatMessage: (state, action) => {
      state.chatMessages.push(action.payload);
    },
    updateLastMessage: (state, action) => {
      if (state.chatMessages.length > 0) {
        state.chatMessages[state.chatMessages.length - 1].content += action.payload;
      }
    },
    setToolExecutionStatus: (state, action) => {
      const { toolName, status } = action.payload;
      state.toolExecutionStatuses[toolName] = status;
    },
    clearToolExecutionStatuses: (state) => {
      state.toolExecutionStatuses = {};
    },
    setAgentState: (state, action) => {
      state.agentState = action.payload;
    },
    clearChat: (state) => {
      state.chatMessages = [];
      state.toolExecutionStatuses = {};
      state.agentState = 'idle';
    }
  },
});

export const {
  addInteractionLog,
  setInteractionLogs,
  addChatMessage,
  updateLastMessage,
  setToolExecutionStatus,
  clearToolExecutionStatuses,
  setAgentState,
  clearChat
} = interactionSlice.actions;

export default interactionSlice.reducer;
