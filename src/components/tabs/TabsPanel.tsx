import * as React from 'react';
import { Box } from '@mui/material';

interface TabPanelProps {
  children?: React.ReactNode;
  id: string;
  tabId: string;
  index: number;
  value: number;
}

export function TabPanel({ children, id, tabId, index, value }: TabPanelProps) {
  return (
    <Box
      role="tabpanel"
      hidden={value !== index}
      id={id}
      aria-labelledby={tabId}
      tabIndex={value === index ? 0 : undefined}
      sx={{ flex: 1, minWidth: 0 }}
    >
      {value === index && (
        <Box sx={{ p: { xs: 1, sm: 3 }, maxWidth: '75ch', mx: 'auto' }}>
          {children}
        </Box>
      )}
    </Box>
  );
}
