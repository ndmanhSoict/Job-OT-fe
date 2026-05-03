import { useState, useRef, useEffect } from 'react';
import {
  Autocomplete,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { useDebounce } from '@/hooks/useDebounce';
import { fetchSearchSuggestionsApi } from '@/api/search.api';
import type { AssetType } from '@/types/ipAsset.types';

interface SearchBarProps {
  value?: string;
  onSearch: (query: string) => void;
  placeholder?: string;
  assetType?: AssetType;
}

export function SearchBar({ value = '', onSearch, placeholder = 'Tìm kiếm...', assetType }: SearchBarProps) {
  const [inputValue, setInputValue] = useState(value);
  const [options, setOptions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [open, setOpen] = useState(false);
  const debouncedValue = useDebounce(inputValue);

  // Store callback in ref — prevents SearchBar from re-firing when the parent
  // re-creates the callback (e.g. because its useCallback deps include filters).
  const onSearchRef = useRef(onSearch);
  useEffect(() => {
    onSearchRef.current = onSearch;
  });

  // Keep input in sync if parent resets the value (e.g. after filter clear)
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Trigger search only when the debounced input value actually changes
  useEffect(() => {
    onSearchRef.current(debouncedValue);
  }, [debouncedValue]); // intentionally omit onSearch — use ref instead

  // Fetch autocomplete suggestions (min 3 chars)
  useEffect(() => {
    if (debouncedValue.length < 3) {
      setOptions([]);
      return;
    }
    setLoadingSuggestions(true);
    fetchSearchSuggestionsApi({ q: debouncedValue, asset_type: assetType })
      .then((items) => setOptions(items.map((i) => i.title)))
      .catch(() => setOptions([]))
      .finally(() => setLoadingSuggestions(false));
  }, [debouncedValue, assetType]);

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 1.25, md: 1.5 },
        borderRadius: 4,
        border: '1px solid',
        borderColor: 'divider',
        background: 'linear-gradient(180deg, #FFFFFF 0%, #F7FAFE 100%)',
        boxShadow: '0 16px 40px rgba(13,59,115,0.08)',
      }}
    >
      <Autocomplete
        freeSolo
        disableClearable
        open={open && options.length > 0}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
        options={options}
        inputValue={inputValue}
        onInputChange={(_, newVal, reason) => {
          if (reason === 'input' || reason === 'clear' || reason === 'reset') {
            setInputValue(newVal);
          }
        }}
        onChange={(_, selected) => {
          if (typeof selected === 'string') {
            setInputValue(selected);
            onSearchRef.current(selected);
          }
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            fullWidth
            placeholder={placeholder}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onSearchRef.current(inputValue);
              }
            }}
            InputProps={{
              ...params.InputProps,
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
              endAdornment: (
                <>
                  {loadingSuggestions && <CircularProgress size={16} sx={{ mr: 1 }} />}
                  {inputValue ? (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setInputValue('');
                          onSearchRef.current('');
                        }}
                        aria-label="Xóa tìm kiếm"
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null}
                  {params.InputProps.endAdornment}
                </>
              ),
              sx: {
                minHeight: 56,
                borderRadius: 3,
                bgcolor: 'white',
              },
            }}
          />
        )}
      />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={1}
        sx={{ mt: 1.25, px: 0.5 }}
      >
        <Typography variant="caption" color="text.secondary">
          Gợi ý xuất hiện từ 3 ký tự. Nhấn Enter hoặc nút tìm để chạy ngay.
        </Typography>
        <Button
          variant="contained"
          size="small"
          onClick={() => onSearchRef.current(inputValue)}
          sx={{ minWidth: 112 }}
        >
          Tìm kiếm
        </Button>
      </Stack>
    </Paper>
  );
}
