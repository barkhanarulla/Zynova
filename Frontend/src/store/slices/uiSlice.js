// src/store/slices/uiSlice.js
import { createSlice } from '@reduxjs/toolkit';

let toastId = 0;

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    toasts: [],
    sidebarOpen: false,
  },
  reducers: {
    addToast: (state, action) => {
      state.toasts.push({
        id: ++toastId,
        type: action.payload.type || 'info',   // 'success' | 'error' | 'warning' | 'info'
        message: action.payload.message,
        duration: action.payload.duration || 4000,
      });
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload;
    },
  },
});

export const { addToast, removeToast, toggleSidebar, setSidebarOpen } = uiSlice.actions;

export const selectToasts      = (state) => state.ui.toasts;
export const selectSidebarOpen = (state) => state.ui.sidebarOpen;

/* ── Helper action creators ─────────────────────────────────── */
export const showSuccess = (message, duration) => addToast({ type: 'success', message, duration });
export const showError   = (message, duration) => addToast({ type: 'error',   message, duration });
export const showWarning = (message, duration) => addToast({ type: 'warning', message, duration });
export const showInfo    = (message, duration) => addToast({ type: 'info',    message, duration });

export default uiSlice.reducer;
