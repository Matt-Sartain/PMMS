import React from 'react';
import { useQuery } from 'react-query';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  CircularProgress,
  Alert,
  Chip,
} from '@mui/material';
import {
  Add as AddIcon,
  LocationOn as LocationIcon,
  Business as BusinessIcon,
} from '@mui/icons-material';
import { propertiesAPI } from '../services/api';
import { Property } from '../types';

function Properties() {
  const navigate = useNavigate();
  
  const {
    data: propertiesResponse,
    isLoading,
    error,
  } = useQuery(
    'properties',
    propertiesAPI.getProperties,
    {
      retry: 1,
      refetchOnWindowFocus: false,
    }
  );

  const properties = propertiesResponse?.data?.data || [];

  const handleViewDetails = (propertyId: string) => {
    navigate(`/properties/${propertyId}`);
  };

  if (isLoading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Alert severity="error" sx={{ mt: 2 }}>
          Failed to load properties. Please try again later.
        </Alert>
      </Container>
    );
  }

  const getPropertyTypeLabel = (type: Property['type']) => {
    const labels = {
      SINGLE_FAMILY: 'Single Family',
      MULTI_FAMILY: 'Multi Family',
      CONDO: 'Condo',
      COMMERCIAL: 'Commercial',
    };
    return labels[type] || type;
  };

  const getStatusColor = (status: Property['status']) => {
    return status === 'ACTIVE' ? 'success' : 'default';
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4">
          Properties ({properties.length})
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => console.log('Add property')}
        >
          Add Property
        </Button>
      </Box>
      
      {properties.length === 0 ? (
        <Paper sx={{ p: 3 }}>
          <Typography variant="body1" color="text.secondary">
            No properties found. Click "Add Property" to create your first property.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {properties.map((property: Property) => (
            <Grid item xs={12} md={6} lg={4} key={property.propertyId}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <BusinessIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" component="h2" noWrap>
                      {property.name}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                    <LocationIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 20, mt: 0.2 }} />
                    <Typography variant="body2" color="text.secondary">
                      {property.address.street}<br />
                      {property.address.city}, {property.address.province} {property.address.postalCode}
                    </Typography>
                  </Box>

                  {property.description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {property.description.length > 100 
                        ? `${property.description.substring(0, 100)}...` 
                        : property.description}
                    </Typography>
                  )}

                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <Chip 
                      label={getPropertyTypeLabel(property.type)} 
                      size="small" 
                      variant="outlined" 
                    />
                    <Chip 
                      label={property.status} 
                      size="small" 
                      color={getStatusColor(property.status)}
                    />
                  </Box>

                  {property.amenities && property.amenities.length > 0 && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                        Amenities:
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {property.amenities.slice(0, 3).join(', ')}
                        {property.amenities.length > 3 && ` +${property.amenities.length - 3} more`}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
                
                <CardActions>
                  <Button 
                    size="small" 
                    color="primary"
                    onClick={() => handleViewDetails(property.propertyId)}
                  >
                    View Details
                  </Button>
                  <Button size="small" color="primary">
                    Edit
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}

export default Properties;