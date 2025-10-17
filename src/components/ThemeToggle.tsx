'use client';

import { IconButton } from '@mui/material';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { toggleDarkMode } from '@/lib/features/table/tableSlice';

export default function ThemeToggle() {
  const dispatch = useAppDispatch();
  const darkMode = useAppSelector(state => state.table.darkMode);

  return (
    <IconButton onClick={() => dispatch(toggleDarkMode())} color="inherit">
      {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
    </IconButton>
  );
}
