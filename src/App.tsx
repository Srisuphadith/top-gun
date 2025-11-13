// import { useState, useEffect } from 'react'

// import './App.css'
// import { BrowserRouter, Routes, Route } from 'react-router-dom'

// function App() {

//   return (
//     <>
//       <BrowserRouter>
//         <Routes>
//           <Route path='/tmp' element={<Home />} />
//           <Route path='defensive' element={<Deff />} />
//           <Route path='offensive' element={<Offen />} />
//           <Route path='/integrate' element={<Integrate />} />
//           <Route path='/' element={<Login />} />
//         </Routes>
//       </BrowserRouter >
//     </>
//   )
// }

// export default App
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
import Integrate from './pages/integrate'
import Login from './pages/login'


// สร้าง Material-UI theme - Military Command Post
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#2E7D32', // Military Green
      light: '#4CAF50',
      dark: '#1B5E20',
    },
    secondary: {
      main: '#FF6B35', // Alert Orange
      light: '#FF8A65',
      dark: '#E64A19',
    },
    background: {
      default: '#2C2038', // Dark Purple
      paper: '#251B30', // Deep Purple
    },
    text: {
      primary: '#E0E1DD', // Light Gray
      secondary: '#9DB2BF', // Medium Gray
    },
    error: {
      main: '#D32F2F', // Military Red
      light: '#F44336',
      dark: '#B71C1C',
    },
    warning: {
      main: '#FFA726', // Tactical Orange
      light: '#FFB74D',
      dark: '#F57C00',
    },
    success: {
      main: '#388E3C', // Tactical Green
      light: '#4CAF50',
      dark: '#2E7D32',
    },
    info: {
      main: '#1976D2', // Tactical Blue
      light: '#2196F3',
      dark: '#0D47A1',
    },

  },
  typography: {
    fontFamily: '"Roboto Mono", "Courier New", monospace',
    h6: {
      fontWeight: 600,
      letterSpacing: '0.5px',
    },
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#251B30',
          borderBottom: '2px solid #2C2038',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#2C2038',
          border: '1px solid #251B30',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#2C2038',
          border: '1px solid #251B30',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          backgroundColor: '#2C2038',
          color: '#E0E1DD',
          fontFamily: '"Roboto Mono", monospace',
          fontSize: '0.75rem',
        },
      },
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
            <Route path="/" element={<Login />} />
            <Route path="/offence" element={<OffenceDashboard />} />
            <Route path="/defence" element={<DefenceDashboard />} />
            <Route path="/multi-offence" element={<MultiOffenceDashboard />} />
            <Route path='/integrate' element={<Integrate />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
