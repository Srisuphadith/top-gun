/**
 * Component หลักของแอพพลิเคชั่น
 * จัดการ routing, theme, และ React Query
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
//import Dashboard from './pages/08_Dashboard';
import OffenceDashboard from './pages/09_OffenceDashboard';
import DefenceDashboard from './pages/10_DefenceDashboard';
import MultiOffenceDashboard from './pages/11_MultiOffenceDashboard';


// สร้าง Material-UI theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

// สร้าง Query Client สำหรับ React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/offence" replace />} />
            <Route path="/offence" element={<OffenceDashboard />} />
            <Route path="/defence" element={<DefenceDashboard />} />
            <Route path="/multi-offence" element={<MultiOffenceDashboard />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
