import React from 'react';
import { Container, Alert } from '@mui/material';

interface ErrorStateProps {
  message?: string;
}

const ErrorState = ({ message = 'Failed to load data. Please try again later.' }: ErrorStateProps) => {
  return (
    <Container maxWidth="lg">
      <Alert severity="error" sx={{ mt: 2 }}>
        {message}
      </Alert>
    </Container>
  );
};

export default ErrorState;