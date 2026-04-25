import { useState } from 'react';
import { Box, IconButton, InputAdornment, Paper, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { useDebounce } from '@/hooks/useDebounce';
import { useEffect } from 'react';

interface SearchBarProps {
  value?: string;
  onSearch: (query: string) => void;
  placeholder?: string;
}

export function SearchBar({ value = '', onSearch, placeholder = 'Tìm kiếm...' }: SearchBarProps) {
  const [inputValue, setInputValue] = useState(value);
  const debouncedValue = useDebounce(inputValue);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    onSearch(debouncedValue);
  }, [debouncedValue, onSearch]);

  return (
    <Paper
      component="form"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(inputValue);
      }}
      elevation={0}
      sx={{
        p: 1,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        background: 'linear-gradient(180deg, #FFFFFF 0%, #FBFCFE 100%)',
      }}
    >
      <TextField
        fullWidth
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder={placeholder}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="action" />
            </InputAdornment>
          ),
          endAdornment: inputValue ? (
            <InputAdornment position="end">
              <IconButton
                size="small"
                onClick={() => setInputValue('')}
                aria-label="Xóa tìm kiếm"
              >
                <ClearIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ) : null,
          sx: {
            borderRadius: 2.5,
            bgcolor: 'white',
            '& fieldset': { border: 'none' },
          },
        }}
      />
      <Box sx={{ px: 1.5, pb: 0.5 }}>
        <Typography variant="caption" color="text.secondary">
          Kết quả sẽ tự động cập nhật sau khi bạn dừng gõ trong giây lát.
        </Typography>
      </Box>
    </Paper>
  );
}
