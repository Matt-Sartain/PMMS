import React from 'react';
import { useQuery, useQueries } from 'react-query';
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
import { propertiesAPI, unitsAPI } from '../services/api';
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
  
  // Debug logging to see the actual property data structure
  React.useEffect(() => {
    if (properties.length > 0) {
      console.log('Debug - Properties data:', properties);
      const prop2001 = properties.find((p: Property) => p.propertyId === 'prop-2001');
      if (prop2001) {
        console.log('Debug - Property prop-2001 full data:', prop2001);
      }
    }
  }, [properties]);

  // Fetch units for each property
  const unitQueries = useQueries(
    properties.map((property: Property) => ({
      queryKey: ['units', property.propertyId],
      queryFn: async () => {
        console.log(`Debug - Fetching ALL units for property: ${property.propertyId}`);
        // Use the enhanced API call to get ALL units (including inactive ones)
        const response = await unitsAPI.getUnits(property.propertyId, true);
        console.log(`Debug - Property ${property.propertyId} returned ${response.data?.data?.length || 0} total units`);
        if (response.data?.data) {
          console.log(`Debug - Units by status:`, response.data.data.reduce((acc: any, unit: any) => {
            acc[unit.status] = (acc[unit.status] || 0) + 1;
            return acc;
          }, {}));
        }
        return response;
      },
      enabled: properties.length > 0,
      retry: 1,
      refetchOnWindowFocus: false,
    }))
  );

  // Create maps for total and occupied unit counts
  const unitData = React.useMemo(() => {
    const data: Record<string, { total: number; occupied: number; available: number }> = {};
    
    properties.forEach((property: Property, index) => {
      const propertyId = property.propertyId;
      const query = unitQueries[index];
      
      // Get total units from metadata, fallback to API data length
      const totalFromMetadata = property.metadata?.units;
      const apiUnits = query?.data?.data?.data || [];
      const totalUnits = totalFromMetadata || apiUnits.length;
      
      // Count occupied and available units from API data
      const occupiedUnits = apiUnits.filter((unit: any) => 
        unit.status === 'OCCUPIED' || unit.status === 'RENTED'
      ).length;
      
      const availableUnits = apiUnits.filter((unit: any) => 
        unit.status === 'AVAILABLE' || unit.status === 'VACANT'
      ).length;
      
      data[propertyId] = {
        total: totalUnits,
        occupied: occupiedUnits,
        available: availableUnits
      };
      
      // Debug logging for prop-2001
      if (propertyId === 'prop-2001') {
        console.log('Debug - Property prop-2001:');
        console.log('  - Full metadata:', property.metadata);
        console.log('  - Property type from metadata:', property.metadata?.propertyType);
        console.log('  - Property type from field:', property.type);
        console.log('  - Metadata total units:', totalFromMetadata);
        console.log('  - API units count:', apiUnits.length);
        console.log('  - Using total:', totalUnits);
        console.log('  - Occupied units:', occupiedUnits);
        console.log('  - Available units:', availableUnits);
        console.log('  - All units:', apiUnits.map((u: any) => ({ unitId: u.unitId, status: u.status })));
      }
    });
    
    return data;
  }, [unitQueries, properties]);

  const handleViewDetails = (propertyId: string) => {
    navigate(`/properties/${propertyId}`);
  };

  const handleEdit = (propertyId: string) => {
    navigate(`/properties/${propertyId}/edit`);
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

  const getPropertyTypeLabel = (property: Property) => {
    console.log(`🔍 DEBUG - getPropertyTypeLabel for ${property.propertyId}:`);
    console.log('  🗂️ Metadata:', property.metadata);
    console.log('  📝 Property type in metadata.type:', property.metadata?.type);
    console.log('  🏷️ Standard type field:', property.type);
    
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
      const displayType = labels[metadataType as keyof typeof labels];
      console.log(`✅ Using metadata.type: ${metadataType} → ${displayType}`);
      return displayType;
    }
    
    // Second try: Use standard property.type field as fallback
    if (property.type && labels[property.type as keyof typeof labels]) {
      const fallbackType = labels[property.type as keyof typeof labels];
      console.log(`✅ Using fallback property.type: ${property.type} → ${fallbackType}`);
      return fallbackType;
    }
    
    // Third try: Return raw values if they exist
    if (metadataType) {
      console.log(`⚠️ Using raw metadata.type: ${metadataType}`);
      return metadataType;
    }
    
    if (property.type) {
      console.log(`⚠️ Using raw property.type: ${property.type}`);
      return property.type;
    }
    
    // Last resort
    console.log(`❌ No property type found - returning Unknown Type`);
    return 'Unknown Type';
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
                    <LocationIcon sx={{ 
                      mr: 1.2, 
                      color: 'text.secondary', 
                      fontSize: 16, 
                      mt: 0.2, 
                      flexShrink: 0 
                    }} />
                    <Typography variant="body2" color="text.secondary" sx={{ 
                      lineHeight: 1.5,
                      flex: 1 
                    }}>
                      {property.address.street}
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

                  <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                    <Chip 
                      label={getPropertyTypeLabel(property) || 'Unknown Type'} 
                      size="small" 
                      variant="outlined"
                      sx={{ 
                        backgroundColor: 'primary.light',
                        color: 'primary.contrastText',
                        '&:hover': { backgroundColor: 'primary.main' }
                      }}
                    />
                    {property.status && (
                      <Chip 
                        label={property.status} 
                        size="small" 
                        color={getStatusColor(property.status)}
                      />
                    )}
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                    <Chip 
                      label={`${unitData[property.propertyId]?.total || 0} Total Unit${(unitData[property.propertyId]?.total || 0) !== 1 ? 's' : ''}`}
                      size="small" 
                      color="info"
                      variant="outlined"
                    />
                    <Chip 
                      label={`${unitData[property.propertyId]?.occupied || 0} Occupied`}
                      size="small" 
                      color="warning"
                      variant="outlined"
                    />
                    {(unitData[property.propertyId]?.available || 0) > 0 && (
                      <Chip 
                        label={`${unitData[property.propertyId]?.available || 0} Available`}
                        size="small" 
                        color="success"
                        variant="outlined"
                      />
                    )}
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
                  <Button 
                    size="small" 
                    color="primary"
                    onClick={() => handleEdit(property.propertyId)}
                  >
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