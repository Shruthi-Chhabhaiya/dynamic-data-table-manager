'use client';

import { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { Container, Box, Typography, Button, AppBar, Toolbar } from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import { makeStore } from '@/lib/store';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import DataTable from '@/components/DataTable';
import SearchBar from '@/components/SearchBar';
import ManageColumnsModal from '@/components/ManageColumnsModal';
import ImportExport from '@/components/ImportExport';
import ThemeToggle from '@/components/ThemeToggle';
import { loadStateFromStorage } from '@/lib/features/table/tableSlice';
import { loadFromLocalStorage, saveToLocalStorage } from '@/utils/localStorage';

const store = makeStore();

function MainContent() {
  const [modalOpen, setModalOpen] = useState(false);
  const darkMode = useAppSelector(state => state.table.darkMode);
  const columns = useAppSelector(state => state.table.columns);
  const dispatch = useAppDispatch();

  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
    },
  });

  useEffect(() => {
    const saved = loadFromLocalStorage();
    if (saved) {
      dispatch(loadStateFromStorage(saved));
    }
  }, [dispatch]);

  useEffect(() => {
    saveToLocalStorage({ columns, darkMode });
  }, [columns, darkMode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Dynamic Data Table Manager
            </Typography>
            <ThemeToggle />
          </Toolbar>
        </AppBar>

        <Container maxWidth="xl" sx={{ 
          mt: 4, 
          mb: 4,
          px: { xs: 2, sm: 3, md: 4 }
        }}>
          <Box sx={{ 
            mb: 3, 
            display: 'flex', 
            gap: 2, 
            flexWrap: 'wrap', 
            alignItems: 'center',
            flexDirection: { xs: 'column', sm: 'row' }
          }}>
            <Box sx={{ width: { xs: '100%', sm: 'auto' } }}>
              <SearchBar />
            </Box>
            <Box sx={{ flexGrow: 1 }} />
            <Box sx={{ 
              display: 'flex', 
              gap: 1,
              flexDirection: { xs: 'column', sm: 'row' },
              width: { xs: '100%', sm: 'auto' }
            }}>
              <ImportExport />
              <Button
                variant="contained"
                startIcon={<SettingsIcon />}
                onClick={() => setModalOpen(true)}
                fullWidth={true}
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Manage Columns
              </Button>
            </Box>
          </Box>

          <DataTable />

          <ManageColumnsModal open={modalOpen} onClose={() => setModalOpen(false)} />
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default function Home() {
  return (
    <Provider store={store}>
      <MainContent />
    </Provider>
  );
}
