import React from 'react';
import { CircularProgress, Box } from '@mui/material';

const Loading = ({ fullScreen = false }) => {
  const style = fullScreen 
    ? {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        width: '100%',
      }
    : {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '2rem',
      };

  return (
    <Box sx={style}>
      <CircularProgress />
    </Box>
  );
};

export default Loading;
