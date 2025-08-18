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
} from '@mui/material';
import {
  Add as AddIcon,
} from '@mui/icons-material';
import { propertiesAPI, unitsAPI } from '../services/api';
import { Property } from '../types';
import PropertyCard from '../components/PropertyCard/PropertyCard';
import LoadingState from '../components/LoadingState/LoadingState';
import ErrorState from '../components/ErrorState/ErrorState';
import { getPropertyTypeLabel, getStatusColor } from '../utils/propertyTypeUtils';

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
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message="Failed to load properties. Please try again later." />;
  }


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
              <PropertyCard
                property={property}
                unitData={unitData[property.propertyId] || { total: 0, occupied: 0, available: 0 }}
                onViewDetails={handleViewDetails}
                onEdit={handleEdit}
                getPropertyTypeLabel={getPropertyTypeLabel}
                getStatusColor={getStatusColor}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}

export default Properties;