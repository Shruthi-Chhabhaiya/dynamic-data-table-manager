'use client';

import { useMemo, useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  IconButton,
  TextField,
  Box,
  TableSortLabel,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { setCurrentPage, setSorting, updateRow, deleteRow, setEditingRowId, reorderColumns } from '@/lib/features/table/tableSlice';
import { TableRow as TableRowType, ColumnConfig } from '@/types';

interface SortableTableCellProps {
  column: ColumnConfig;
  sortColumn: string | null;
  sortDirection: 'asc' | 'desc';
  onSort: (columnId: string) => void;
}

function SortableTableCell({ column, sortColumn, sortDirection, onSort }: SortableTableCellProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: column.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <TableCell
      ref={setNodeRef}
      style={style}
      {...attributes}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <DragIndicatorIcon
          {...listeners}
          sx={{ 
            cursor: 'grab', 
            color: 'text.secondary',
            fontSize: '1.2rem',
            '&:active': { cursor: 'grabbing' }
          }}
        />
        {column.sortable ? (
          <TableSortLabel
            active={sortColumn === column.id}
            direction={sortColumn === column.id ? sortDirection : 'asc'}
            onClick={() => onSort(column.id)}
          >
            {column.label}
          </TableSortLabel>
        ) : (
          column.label
        )}
      </Box>
    </TableCell>
  );
}

export default function DataTable() {
  const dispatch = useAppDispatch();
  const { rows, columns, searchQuery, sortColumn, sortDirection, currentPage, rowsPerPage, editingRowId } = useAppSelector(state => state.table);
  
  const [editedRow, setEditedRow] = useState<TableRowType | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<string | null>(null);

  const visibleColumns = useMemo(() => columns.filter(col => col.visible), [columns]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = columns.findIndex((col) => col.id === active.id);
      const newIndex = columns.findIndex((col) => col.id === over.id);
      
      const reordered = arrayMove(columns, oldIndex, newIndex);
      dispatch(reorderColumns(reordered));
    }
  };

  const filteredAndSortedRows = useMemo(() => {
    let filtered = rows;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = rows.filter(row =>
        Object.values(row).some(val =>
          String(val).toLowerCase().includes(query)
        )
      );
    }

    if (sortColumn) {
      filtered = [...filtered].sort((a, b) => {
        const aVal = a[sortColumn];
        const bVal = b[sortColumn];
        
        if (aVal === undefined || aVal === null) return 1;
        if (bVal === undefined || bVal === null) return -1;
        
        const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
        return sortDirection === 'asc' ? comparison : -comparison;
      });
    }

    return filtered;
  }, [rows, searchQuery, sortColumn, sortDirection]);

  const paginatedRows = useMemo(() => {
    const start = currentPage * rowsPerPage;
    return filteredAndSortedRows.slice(start, start + rowsPerPage);
  }, [filteredAndSortedRows, currentPage, rowsPerPage]);

  const handleSort = (columnId: string) => {
    if (sortColumn === columnId) {
      dispatch(setSorting({ column: columnId, direction: sortDirection === 'asc' ? 'desc' : 'asc' }));
    } else {
      dispatch(setSorting({ column: columnId, direction: 'asc' }));
    }
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    dispatch(setCurrentPage(newPage));
  };

  const handleEditStart = (row: TableRowType) => {
    dispatch(setEditingRowId(row.id));
    setEditedRow({ ...row });
  };

  const handleEditCancel = () => {
    dispatch(setEditingRowId(null));
    setEditedRow(null);
  };

  const handleEditSave = () => {
    if (editedRow) {
      dispatch(updateRow(editedRow));
      setEditedRow(null);
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    if (editedRow) {
      const parsedValue = field === 'age' ? parseInt(value) || 0 : value;
      setEditedRow({ ...editedRow, [field]: parsedValue });
    }
  };

  const handleDeleteClick = (rowId: string) => {
    setRowToDelete(rowId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (rowToDelete) {
      dispatch(deleteRow(rowToDelete));
    }
    setDeleteDialogOpen(false);
    setRowToDelete(null);
  };

  return (
    <>
      <TableContainer 
        component={Paper}
        sx={{
          overflowX: 'auto',
          '& .MuiTable-root': {
            minWidth: { xs: '100%', sm: 650 },
          },
        }}
      >
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <Table>
            <TableHead>
              <TableRow>
                <SortableContext
                  items={visibleColumns.map(col => col.id)}
                  strategy={horizontalListSortingStrategy}
                >
                  {visibleColumns.map((column) => (
                    <SortableTableCell
                      key={column.id}
                      column={column}
                      sortColumn={sortColumn}
                      sortDirection={sortDirection}
                      onSort={handleSort}
                    />
                  ))}
                </SortableContext>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedRows.map((row) => {
                const isEditing = editingRowId === row.id;
                const displayRow = isEditing && editedRow ? editedRow : row;

                return (
                  <TableRow key={row.id} hover>
                    {visibleColumns.map((column) => (
                      <TableCell key={column.id}>
                        {isEditing ? (
                          <TextField
                            size="small"
                            type={column.id === 'age' ? 'number' : 'text'}
                            value={displayRow[column.id] || ''}
                            onChange={(e) => handleFieldChange(column.id, e.target.value)}
                            fullWidth
                          />
                        ) : (
                          displayRow[column.id]
                        )}
                      </TableCell>
                    ))}
                    <TableCell align="right">
                      {isEditing ? (
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                          <IconButton size="small" color="primary" onClick={handleEditSave}>
                            <SaveIcon />
                          </IconButton>
                          <IconButton size="small" color="error" onClick={handleEditCancel}>
                            <CancelIcon />
                          </IconButton>
                        </Box>
                      ) : (
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                          <IconButton size="small" onClick={() => handleEditStart(row)}>
                            <EditIcon />
                          </IconButton>
                          <IconButton size="small" color="error" onClick={() => handleDeleteClick(row.id)}>
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </DndContext>
      </TableContainer>

      <TablePagination
        component="div"
        count={filteredAndSortedRows.length}
        page={currentPage}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[10]}
      />

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this row? This action cannot be undone.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
