import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { errMsg } from '../api/axios';

export const fetchCourses = createAsyncThunk('courses/fetch', async (params = {}, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/courses', { params });
    return data.data;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const fetchCategories = createAsyncThunk('courses/categories', async () => {
  const { data } = await api.get('/categories');
  return data.data;
});

export const fetchMyEnrollments = createAsyncThunk('courses/myEnrollments', async () => {
  const { data } = await api.get('/enrollments/my');
  return data.data;
});

const courseSlice = createSlice({
  name: 'courses',
  initialState: { list: [], categories: [], myEnrollments: [], loading: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchCourses.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchCourses.fulfilled, (s, a) => { s.loading = false; s.list = a.payload; })
      .addCase(fetchCourses.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(fetchCategories.fulfilled, (s, a) => { s.categories = a.payload; })
      .addCase(fetchMyEnrollments.fulfilled, (s, a) => { s.myEnrollments = a.payload; });
  },
});

export default courseSlice.reducer;
