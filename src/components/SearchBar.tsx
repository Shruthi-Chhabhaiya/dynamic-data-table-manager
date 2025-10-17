'use client';

import { TextField, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { setSearchQuery } from '@/lib/features/table/tableSlice';

export default function SearchBar() {
  const dispatch = useAppDispatch();
  const searchQuery = useAppSelector(state => state.table.searchQuery);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setSearchQuery(event.target.value));
  };

  return (
    <TextField
      fullWidth
      variant="outlined"
      placeholder="Search all fields..."
      value={searchQuery}
      onChange={handleSearchChange}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon />
          </InputAdornment>
        ),
      }}
      sx={{ maxWidth: 400 }}
    />
  );
}
