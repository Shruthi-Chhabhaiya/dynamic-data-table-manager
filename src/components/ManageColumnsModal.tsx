'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormGroup,
  FormControlLabel,
  Checkbox,
  TextField,
  Box,
  Typography,
} from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { toggleColumnVisibility, addColumn } from '@/lib/features/table/tableSlice';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function ManageColumnsModal({ open, onClose }: Props) {
  const dispatch = useAppDispatch();
  const columns = useAppSelector(state => state.table.columns);
  const [newColumnName, setNewColumnName] = useState('');

  const handleToggle = (columnId: string) => {
    dispatch(toggleColumnVisibility(columnId));
  };

  const handleAddColumn = () => {
    if (newColumnName.trim()) {
      const columnId = newColumnName.toLowerCase().replace(/\s+/g, '_');
      const exists = columns.some(col => col.id === columnId);
      
      if (!exists) {
        dispatch(addColumn({
          id: columnId,
          label: newColumnName.trim(),
          visible: true,
          sortable: true,
        }));
        setNewColumnName('');
      } else {
        alert('Column already exists!');
      }
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Manage Columns</DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Add New Column
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              size="small"
              fullWidth
              placeholder="Column name"
              value={newColumnName}
              onChange={(e) => setNewColumnName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddColumn()}
            />
            <Button variant="contained" onClick={handleAddColumn}>
              Add
            </Button>
          </Box>
        </Box>

        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Show/Hide Columns
        </Typography>
        <FormGroup>
          {columns.map((column) => (
            <FormControlLabel
              key={column.id}
              control={
                <Checkbox
                  checked={column.visible}
                  onChange={() => handleToggle(column.id)}
                />
              }
              label={column.label}
            />
          ))}
        </FormGroup>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
