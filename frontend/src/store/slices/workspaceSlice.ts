import {createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { BasicUser, Project, Task } from '../../types';

interface WorkspaceState {
    projects: Project[];
    tasks: Task[];
    users: BasicUser[];
}

const initialState: WorkspaceState = {
    projects: [],
    tasks: [],
    users: [],
};

const WorkspaceSlice = createSlice({
    name: 'workspace',
    initialState,
    reducers: {
        setWorkspace(
            state, 
            action: PayloadAction<{
                projects: Project[];
                tasks: Task[];
                users: BasicUser[];
            }>
        ) {
            state.projects = action.payload.projects;
            state.tasks = action.payload.tasks;
            state.users = action.payload.users;
        }, 
        clearWorkspace(state) {
            state.projects = [];
            state.tasks = [];
            state.users = [];
        },
    },
});

export const {setWorkspace, clearWorkspace} = WorkspaceSlice.actions;
export const workspaceReducer = WorkspaceSlice.reducer;