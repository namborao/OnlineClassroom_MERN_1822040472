import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { errMsg } from '../api/axios';

const saved = JSON.parse(localStorage.getItem('user') || 'null');

export const login = createAsyncThunk('auth/login', async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', body);
    return data;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const register = createAsyncThunk('auth/register', async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', body);
    return data;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

// Kiểm tra lại token khi tải trang (tài khoản có thể đã bị khóa)
export const fetchMe = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/me');
    return data.user;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

const persist = (token, user) => {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: saved, token: localStorage.getItem('token'), loading: false, error: null },
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (b) => {
    const pending = (s) => { s.loading = true; s.error = null; };
    const ok = (s, a) => {
      s.loading = false;
      s.user = a.payload.user;
      s.token = a.payload.token;
      persist(a.payload.token, a.payload.user);
    };
    const fail = (s, a) => { s.loading = false; s.error = a.payload; };
    b.addCase(login.pending, pending).addCase(login.fulfilled, ok).addCase(login.rejected, fail);
    b.addCase(register.pending, pending).addCase(register.fulfilled, ok).addCase(register.rejected, fail);
    b.addCase(fetchMe.fulfilled, (s, a) => {
      s.user = a.payload;
      localStorage.setItem('user', JSON.stringify(a.payload));
    });
    b.addCase(fetchMe.rejected, (s) => {
      s.user = null;
      s.token = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
