'use client';

import { useRef, useState } from 'react';
import { Button, Box, Alert, Snackbar } from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DownloadIcon from '@mui/icons-material/Download';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { setRows } from '@/lib/features/table/tableSlice';
import { parseCSV, exportToCSV } from '@/utils/csvHelpers';

export default function ImportExport() {
  const dispatch = useAppDispatch();
  const { rows, columns } = useAppSelector(state => state.table);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const parsedRows = await parseCSV(file);
      dispatch(setRows(parsedRows));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import CSV');
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleExport = () => {
    exportToCSV(rows, columns);
  };

  return (
    <>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          style={{ display: 'none' }}
          onChange={handleImport}
        />
        
        <Button
          variant="outlined"
          startIcon={<UploadFileIcon />}
          onClick={() => fileInputRef.current?.click()}
        >
          Import CSV
        </Button>
        
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={handleExport}
        >
          Export CSV
        </Button>
      </Box>

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      </Snackbar>
    </>
  );
}
