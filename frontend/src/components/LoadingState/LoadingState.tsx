import React from 'react';
import { Box, Container, CircularProgress } from '@mui/material';

interface LoadingStateProps {
  minHeight?: string;
}

const LoadingState = ({ minHeight = '400px' }: LoadingStateProps) => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight 
      }}>
        <CircularProgress />
      </Box>
    </Container>
  );
};

export default LoadingState;