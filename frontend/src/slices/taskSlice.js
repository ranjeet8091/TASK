import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../api';

// Thunks
export const fetchTasks = createAsyncThunk('tasks/fetch', async (_, { rejectWithValue }) => {
  try {
    const res = await API.get('/tasks');
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const addTask = createAsyncThunk('tasks/add', async (payload, { rejectWithValue }) => {
  try {
    const res = await API.post('/tasks', payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateTask = createAsyncThunk('tasks/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await API.put(`/tasks/${id}`, data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const deleteTask = createAsyncThunk('tasks/delete', async (id, { rejectWithValue }) => {
  try {
    const res = await API.delete(`/tasks/${id}`);
    return { id, msg: res.data.message };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    socketTaskCreated: (state, action) => {
      state.items.unshift(action.payload.task);
    },
    socketTaskUpdated: (state, action) => {
      const task = action.payload.task;
      const idx = state.items.findIndex((t) => t._id === task._id);
      if (idx >= 0) state.items[idx] = task;
    },
    socketTaskDeleted: (state, action) => {
      state.items = state.items.filter((t) => t._id !== action.payload.taskId);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchTasks.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; })
      .addCase(fetchTasks.rejected, (s, a) => { s.loading = false; s.error = a.payload; })

      .addCase(addTask.fulfilled, (s, a) => { s.items.unshift(a.payload); })
      .addCase(updateTask.fulfilled, (s, a) => {
        const idx = s.items.findIndex((t) => t._id === a.payload._id);
        if (idx >= 0) s.items[idx] = a.payload;
      })
      .addCase(deleteTask.fulfilled, (s, a) => {
        s.items = s.items.filter((t) => t._id !== a.payload.id);
      });
  }
});

export const { socketTaskCreated, socketTaskUpdated, socketTaskDeleted } = tasksSlice.actions;
export default tasksSlice.reducer;
