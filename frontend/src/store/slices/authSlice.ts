import {createSlice, type PayloadAction} from '@reduxjs/toolkit';
import type { User } from '../../types';

interface AuthState {
    token: string;
    refreshToken: string;
    currentUser: User | null;
}

const initialState: AuthState = {
    token: '',
    refreshToken: '',
    currentUser: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setSession(state, action: PayloadAction<{token: string; refreshToken: string, user: User}>) {
            state.token = action.payload.token;
            state.refreshToken = action.payload.refreshToken;
            state.currentUser = action.payload.user;
        },
        clearSession(state) {
            state.token = '';
            state.refreshToken = '';
            state.currentUser = null;
        },
    },
});

export const {setSession, clearSession} = authSlice.actions;
export const authReducer = authSlice.reducer;