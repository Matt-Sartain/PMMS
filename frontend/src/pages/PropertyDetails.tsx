import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  IconButton,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  LocationOn as LocationIcon,
  Business as BusinessIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { propertiesAPI } from '../services/api';
import { Property } from '../types';

function PropertyDetails() {
  const { propertyId } = useParams<{ propertyId: string }>();
  const navigate = useNavigate();

  const {
    data: propertyResponse,
    isLoading,
    error,
  } = useQuery(
    ['property', propertyId],
    () => propertiesAPI.getProperty(propertyId!),
    {
      retry: 1,
      refetchOnWindowFocus: false,
      enabled: !!propertyId,
    }
  );

  const property = propertyResponse?.data?.data;

  // Debug logging for PropertyDetails
  React.useEffect(() => {
    if (property && propertyId === 'prop-2001') {
      console.log('🔍 PropertyDetails DEBUG for prop-2001:');
      console.log('  📋 Full property:', property);
      console.log('  🏷️ Property status:', property.status);
      console.log('  📝 Property type result:', getPropertyTypeLabel(property));
      console.log('  🗂️ Metadata:', property.metadata);
    }
  }, [property, propertyId]);

  const handleBack = () => {
    navigate('/properties');
  };

  const handleEdit = () => {
    navigate(`/properties/${propertyId}/edit`);
  };

  const handleDelete = () => {
    console.log('Delete property:', propertyId);
    // TODO: Implement delete functionality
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

  if (error || !property) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ mb: 3 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={handleBack}
            sx={{ mb: 2 }}
          >
            Back to Properties
          </Button>
        </Box>
        <Alert severity="error">
          {error ? 'Failed to load property details.' : 'Property not found.'}
        </Alert>
      </Container>
    );
  }

  const getPropertyTypeLabel = (property: Property) => {
    // Property type labels
    const labels = {
      SINGLE_FAMILY: 'Single Family',
      MULTI_FAMILY: 'Multi Family',
      CONDO: 'Condo',
      COMMERCIAL: 'Commercial',
      APARTMENT: 'Apartment',
    };
    
    // First try: Use metadata.type (the correct field!)
    const metadataType = property.metadata?.type;
    if (metadataType && labels[metadataType as keyof typeof labels]) {
      return labels[metadataType as keyof typeof labels];
    }
    
    // Second try: Use standard property.type field as fallback
    if (property.type && labels[property.type as keyof typeof labels]) {
      return labels[property.type as keyof typeof labels];
    }
    
    // Third try: Return raw values if they exist
    if (metadataType) {
      return metadataType;
    }
    
    if (property.type) {
      return property.type;
    }
    
    // Last resort
    return 'Unknown Type';
  };

  const getStatusColor = (status: Property['status']) => {
    return status === 'ACTIVE' ? 'success' : 'default';
  };

  return (
    <Container maxWidth="lg">
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleBack}
          sx={{ mb: 2 }}
        >
          Back to Properties
        </Button>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="h4" sx={{ mb: 1 }}>
              {property.name}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Chip 
                label={getPropertyTypeLabel(property) || 'Property'} 
                variant="outlined"
                sx={{ 
                  backgroundColor: 'primary.light',
                  color: 'primary.contrastText',
                }}
              />
              {property.status && (
                <Chip 
                  label={property.status} 
                  color={getStatusColor(property.status)}
                />
              )}
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton
              color="primary"
              onClick={handleEdit}
              sx={{ bgcolor: 'action.hover' }}
            >
              <EditIcon />
            </IconButton>
            <IconButton
              color="error"
              onClick={handleDelete}
              sx={{ bgcolor: 'action.hover' }}
            >
              <DeleteIcon />
            </IconButton>
          </Box>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Main Information */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                <BusinessIcon sx={{ mr: 1 }} />
                Property Information
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Property ID
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {property.propertyId}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Property Type
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {getPropertyTypeLabel(property)}
                  </Typography>
                </Grid>
                
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Description
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {property.description || 'No description provided.'}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Address Information */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                <LocationIcon sx={{ mr: 1, fontSize: 20, color: 'text.secondary' }} />
                Address
              </Typography>
              
              <Typography variant="body1">
                {property.address.street}
              </Typography>
              <Typography variant="body1">
                {property.address.city}, {property.address.province} {property.address.postalCode}
              </Typography>
              <Typography variant="body1">
                {property.address.country}
              </Typography>
            </CardContent>
          </Card>

          {/* Amenities */}
          {property.amenities && property.amenities.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Amenities
                </Typography>
                <List dense>
                  {property.amenities.map((amenity, index) => (
                    <ListItem key={index} divider={index < property.amenities!.length - 1}>
                      <ListItemText primary={amenity} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          )}
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Property Details
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Status
                </Typography>
                <Chip 
                  label={property.status} 
                  color={getStatusColor(property.status)}
                  size="small"
                />
              </Box>
              
              <Divider sx={{ my: 2 }} />
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Created Date
                </Typography>
                <Typography variant="body2">
                  {new Date(property.createdAt).toLocaleDateString()}
                </Typography>
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Last Updated
                </Typography>
                <Typography variant="body2">
                  {new Date(property.updatedAt).toLocaleDateString()}
                </Typography>
              </Box>
              
              <Divider sx={{ my: 2 }} />
              
              <Button
                variant="outlined"
                fullWidth
                onClick={() => console.log('View units for property:', propertyId)}
                sx={{ mb: 1 }}
              >
                View Units
              </Button>
              
              <Button
                variant="outlined"
                fullWidth
                onClick={() => console.log('View leases for property:', propertyId)}
              >
                View Leases
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}

export default PropertyDetails;