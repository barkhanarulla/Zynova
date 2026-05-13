// src/store/slices/courseSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import courseService from '../../services/courseService';

export const fetchAllCourses = createAsyncThunk(
  'course/fetchAll',
  async (filters, { rejectWithValue }) => {
    try {
      const data = await courseService.getAllCourses(filters);
      return data.courses || data;
    } catch (err) {
      return rejectWithValue('Failed to load courses');
    }
  }
);

export const fetchCourseById = createAsyncThunk(
  'course/fetchById',
  async (courseId, { rejectWithValue }) => {
    try {
      const data = await courseService.getCourseById(courseId);
      return data.course || data;
    } catch (err) {
      return rejectWithValue('Failed to load course');
    }
  }
);

const courseSlice = createSlice({
  name: 'course',
  initialState: {
    courses: [],
    currentCourse: null,
    wishlist: JSON.parse(localStorage.getItem('zynova-wishlist') || '[]'),
    loading: false,
    error: null,
  },
  reducers: {
    toggleWishlist: (state, action) => {
      const id = action.payload;
      const idx = state.wishlist.indexOf(id);
      if (idx >= 0) {
        state.wishlist.splice(idx, 1);
      } else {
        state.wishlist.push(id);
      }
      localStorage.setItem('zynova-wishlist', JSON.stringify(state.wishlist));
    },
    clearCurrentCourse: (state) => {
      state.currentCourse = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllCourses.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAllCourses.fulfilled, (state, action) => {
        state.loading = false; state.courses = action.payload;
      })
      .addCase(fetchAllCourses.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      })
      .addCase(fetchCourseById.pending, (state) => { state.loading = true; })
      .addCase(fetchCourseById.fulfilled, (state, action) => {
        state.loading = false; state.currentCourse = action.payload;
      })
      .addCase(fetchCourseById.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      });
  },
});

export const { toggleWishlist, clearCurrentCourse } = courseSlice.actions;
export const selectCourses       = (state) => state.course.courses;
export const selectCurrentCourse = (state) => state.course.currentCourse;
export const selectWishlist      = (state) => state.course.wishlist;
export const selectCourseLoading = (state) => state.course.loading;
export default courseSlice.reducer;
