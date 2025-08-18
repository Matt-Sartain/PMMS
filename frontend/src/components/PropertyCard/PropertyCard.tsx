import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Typography,
  Chip,
} from '@mui/material';
import {
  LocationOn as LocationIcon,
  Business as BusinessIcon,
} from '@mui/icons-material';
import { Property } from '../../types';

interface PropertyCardProps {
  property: Property;
  unitData: {
    total: number;
    occupied: number;
    available: number;
  };
  onViewDetails: (propertyId: string) => void;
  onEdit: (propertyId: string) => void;
  getPropertyTypeLabel: (property: Property) => string;
  getStatusColor: (status: Property['status']) => 'success' | 'default';
}

const PropertyCard = ({
  property,
  unitData,
  onViewDetails,
  onEdit,
  getPropertyTypeLabel,
  getStatusColor
}: PropertyCardProps) => {
  return (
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
            label={`${unitData?.total || 0} Total Unit${(unitData?.total || 0) !== 1 ? 's' : ''}`}
            size="small" 
            color="info"
            variant="outlined"
          />
          <Chip 
            label={`${unitData?.occupied || 0} Occupied`}
            size="small" 
            color="warning"
            variant="outlined"
          />
          {(unitData?.available || 0) > 0 && (
            <Chip 
              label={`${unitData?.available || 0} Available`}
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
          onClick={() => onViewDetails(property.propertyId)}
        >
          View Details
        </Button>
        <Button 
          size="small" 
          color="primary"
          onClick={() => onEdit(property.propertyId)}
        >
          Edit
        </Button>
      </CardActions>
    </Card>
  );
};

export default PropertyCard;