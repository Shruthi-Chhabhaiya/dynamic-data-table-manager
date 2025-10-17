import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TableState, TableRow, ColumnConfig, SortDirection } from '@/types';

const defaultColumns: ColumnConfig[] = [
  { id: 'name', label: 'Name', visible: true, sortable: true },
  { id: 'email', label: 'Email', visible: true, sortable: true },
  { id: 'age', label: 'Age', visible: true, sortable: true },
  { id: 'role', label: 'Role', visible: true, sortable: true },
  { id: 'department', label: 'Department', visible: false, sortable: true },
  { id: 'location', label: 'Location', visible: false, sortable: true },
];

const sampleData: TableRow[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice@example.com', age: 28, role: 'Developer', department: 'Engineering', location: 'New York' },
  { id: '2', name: 'Bob Smith', email: 'bob@example.com', age: 34, role: 'Designer', department: 'Design', location: 'San Francisco' },
  { id: '3', name: 'Carol White', email: 'carol@example.com', age: 29, role: 'Manager', department: 'Operations', location: 'Boston' },
  { id: '4', name: 'David Brown', email: 'david@example.com', age: 42, role: 'Developer', department: 'Engineering', location: 'Austin' },
  { id: '5', name: 'Emma Davis', email: 'emma@example.com', age: 31, role: 'Analyst', department: 'Finance', location: 'Chicago' },
  { id: '6', name: 'Frank Miller', email: 'frank@example.com', age: 27, role: 'Developer', department: 'Engineering', location: 'Seattle' },
  { id: '7', name: 'Grace Lee', email: 'grace@example.com', age: 35, role: 'Manager', department: 'Operations', location: 'Portland' },
  { id: '8', name: 'Henry Wilson', email: 'henry@example.com', age: 30, role: 'Designer', department: 'Design', location: 'Denver' },
  { id: '9', name: 'Ivy Chen', email: 'ivy@example.com', age: 26, role: 'Analyst', department: 'Finance', location: 'Miami' },
  { id: '10', name: 'Jack Taylor', email: 'jack@example.com', age: 38, role: 'Developer', department: 'Engineering', location: 'Dallas' },
  { id: '11', name: 'Kelly Martinez', email: 'kelly@example.com', age: 32, role: 'Designer', department: 'Design', location: 'Phoenix' },
  { id: '12', name: 'Leo Anderson', email: 'leo@example.com', age: 29, role: 'Manager', department: 'Operations', location: 'Atlanta' },
];

const initialState: TableState = {
  rows: sampleData,
  columns: defaultColumns,
  searchQuery: '',
  sortColumn: null,
  sortDirection: 'asc',
  currentPage: 0,
  rowsPerPage: 10,
  editingRowId: null,
  darkMode: false,
};

const tableSlice = createSlice({
  name: 'table',
  initialState,
  reducers: {
    setRows: (state, action: PayloadAction<TableRow[]>) => {
      state.rows = action.payload;
      state.currentPage = 0;
    },
    
    addRow: (state, action: PayloadAction<TableRow>) => {
      state.rows.push(action.payload);
    },
    
    updateRow: (state, action: PayloadAction<TableRow>) => {
      const index = state.rows.findIndex(row => row.id === action.payload.id);
      if (index !== -1) {
        state.rows[index] = action.payload;
      }
      state.editingRowId = null;
    },
    
    deleteRow: (state, action: PayloadAction<string>) => {
      state.rows = state.rows.filter(row => row.id !== action.payload);
    },
    
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      state.currentPage = 0;
    },
    
    setSorting: (state, action: PayloadAction<{ column: string; direction: SortDirection }>) => {
      state.sortColumn = action.payload.column;
      state.sortDirection = action.payload.direction;
    },
    
    toggleColumnVisibility: (state, action: PayloadAction<string>) => {
      const column = state.columns.find(col => col.id === action.payload);
      if (column) {
        column.visible = !column.visible;
      }
    },
    
    addColumn: (state, action: PayloadAction<ColumnConfig>) => {
      state.columns.push(action.payload);
    },
    
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    
    setEditingRowId: (state, action: PayloadAction<string | null>) => {
      state.editingRowId = action.payload;
    },
    
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
    },
    
    loadStateFromStorage: (state, action: PayloadAction<Partial<TableState>>) => {
      return { ...state, ...action.payload };
    },
    
    reorderColumns: (state, action: PayloadAction<ColumnConfig[]>) => {
      state.columns = action.payload;
    },
  },
});

export const {
  setRows,
  addRow,
  updateRow,
  deleteRow,
  setSearchQuery,
  setSorting,
  toggleColumnVisibility,
  addColumn,
  setCurrentPage,
  setEditingRowId,
  toggleDarkMode,
  loadStateFromStorage,
  reorderColumns,
} = tableSlice.actions;

export default tableSlice.reducer;
