import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Chip,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { propertiesAPI } from '../services/api';
import { Property } from '../types';

// Validation schema
const propertyValidationSchema = Yup.object({
  name: Yup.string()
    .required('Property name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters'),
  type: Yup.string()
    .required('Property type is required')
    .oneOf(['SINGLE_FAMILY', 'MULTI_FAMILY', 'CONDO', 'COMMERCIAL'], 'Invalid property type'),
  description: Yup.string()
    .max(500, 'Description must not exceed 500 characters'),
  status: Yup.string()
    .required('Status is required')
    .oneOf(['ACTIVE', 'INACTIVE'], 'Invalid status'),
  address: Yup.object({
    street: Yup.string()
      .required('Street address is required')
      .max(200, 'Street address must not exceed 200 characters'),
    city: Yup.string()
      .required('City is required')
      .max(100, 'City must not exceed 100 characters'),
    province: Yup.string()
      .required('Province/State is required')
      .max(100, 'Province must not exceed 100 characters'),
    postalCode: Yup.string()
      .required('Postal/ZIP code is required')
      .matches(/^[A-Za-z0-9\s-]{3,10}$/, 'Invalid postal/ZIP code format'),
    country: Yup.string()
      .required('Country is required')
      .max(100, 'Country must not exceed 100 characters'),
  }),
  amenities: Yup.array().of(Yup.string()),
});

// Form field component wrapper
interface FormFieldProps {
  name: string;
  label: string;
  type?: string;
  multiline?: boolean;
  rows?: number;
  select?: boolean;
  children?: React.ReactNode;
  required?: boolean;
}

const FormField: React.FC<FormFieldProps> = ({ 
  name, 
  label, 
  type = 'text', 
  multiline = false, 
  rows = 1,
  select = false,
  children,
  required = false 
}) => (
  <Field name={name}>
    {({ field, meta }: any) => (
      <TextField
        {...field}
        label={label}
        type={type}
        multiline={multiline}
        rows={rows}
        select={select}
        fullWidth
        required={required}
        error={meta.touched && Boolean(meta.error)}
        helperText={meta.touched && meta.error}
        variant="outlined"
        margin="normal"
      >
        {children}
      </TextField>
    )}
  </Field>
);

function PropertyEdit() {
  const { propertyId } = useParams<{ propertyId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [amenityInput, setAmenityInput] = React.useState('');

  // Fetch property data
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

  // Update mutation
  const updateMutation = useMutation(
    (data: Partial<Property>) => propertiesAPI.updateProperty(propertyId!, data),
    {
      onSuccess: (response) => {
        toast.success('Property updated successfully!');
        queryClient.invalidateQueries(['property', propertyId]);
        queryClient.invalidateQueries('properties');
        navigate(`/properties/${propertyId}`);
      },
      onError: (error: any) => {
        const message = error.response?.data?.error?.message || 'Failed to update property';
        toast.error(message);
      },
    }
  );

  const property = propertyResponse?.data?.data;

  const handleBack = () => {
    navigate(`/properties/${propertyId}`);
  };

  const handleSubmit = async (values: any, { setSubmitting }: any) => {
    try {
      await updateMutation.mutateAsync(values);
    } catch (error) {
      // Error handling is done in the mutation
    } finally {
      setSubmitting(false);
    }
  };

  const addAmenity = (amenities: string[], setFieldValue: any) => {
    if (amenityInput.trim() && !amenities.includes(amenityInput.trim())) {
      const newAmenities = [...amenities, amenityInput.trim()];
      setFieldValue('amenities', newAmenities);
      setAmenityInput('');
    }
  };

  const removeAmenity = (index: number, amenities: string[], setFieldValue: any) => {
    const newAmenities = amenities.filter((_, i) => i !== index);
    setFieldValue('amenities', newAmenities);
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
            Back to Property Details
          </Button>
        </Box>
        <Alert severity="error">
          {error ? 'Failed to load property details.' : 'Property not found.'}
        </Alert>
      </Container>
    );
  }

  const initialValues = {
    name: property.name || '',
    type: property.type || 'SINGLE_FAMILY',
    description: property.description || '',
    status: property.status || 'ACTIVE',
    address: {
      street: property.address?.street || '',
      city: property.address?.city || '',
      province: property.address?.province || '',
      postalCode: property.address?.postalCode || '',
      country: property.address?.country || '',
    },
    amenities: property.amenities || [],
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
          Back to Property Details
        </Button>
        
        <Typography variant="h4" sx={{ mb: 1 }}>
          Edit Property: {property.name}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Property ID: {property.propertyId}
        </Typography>
      </Box>

      <Formik
        initialValues={initialValues}
        validationSchema={propertyValidationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ values, setFieldValue, isSubmitting, errors, touched }) => (
          <Form>
            <Grid container spacing={3}>
              {/* Basic Information */}
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Basic Information
                    </Typography>
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <FormField
                          name="name"
                          label="Property Name"
                          required
                        />
                      </Grid>
                      
                      <Grid item xs={12} md={6}>
                        <FormField
                          name="type"
                          label="Property Type"
                          select
                          required
                        >
                          <MenuItem value="SINGLE_FAMILY">Single Family</MenuItem>
                          <MenuItem value="MULTI_FAMILY">Multi Family</MenuItem>
                          <MenuItem value="CONDO">Condo</MenuItem>
                          <MenuItem value="COMMERCIAL">Commercial</MenuItem>
                        </FormField>
                      </Grid>
                      
                      <Grid item xs={12}>
                        <FormField
                          name="description"
                          label="Description"
                          multiline
                          rows={4}
                        />
                      </Grid>
                      
                      <Grid item xs={12} md={6}>
                        <Field name="status">
                          {({ field, meta }: any) => (
                            <FormControlLabel
                              control={
                                <Switch
                                  checked={field.value === 'ACTIVE'}
                                  onChange={(e) => 
                                    setFieldValue('status', e.target.checked ? 'ACTIVE' : 'INACTIVE')
                                  }
                                  color="primary"
                                />
                              }
                              label={`Status: ${field.value}`}
                            />
                          )}
                        </Field>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* Address Information */}
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Address Information
                    </Typography>
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <FormField
                          name="address.street"
                          label="Street Address"
                          required
                        />
                      </Grid>
                      
                      <Grid item xs={12} md={6}>
                        <FormField
                          name="address.city"
                          label="City"
                          required
                        />
                      </Grid>
                      
                      <Grid item xs={12} md={6}>
                        <FormField
                          name="address.province"
                          label="Province/State"
                          required
                        />
                      </Grid>
                      
                      <Grid item xs={12} md={6}>
                        <FormField
                          name="address.postalCode"
                          label="Postal/ZIP Code"
                          required
                        />
                      </Grid>
                      
                      <Grid item xs={12} md={6}>
                        <FormField
                          name="address.country"
                          label="Country"
                          required
                        />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* Amenities */}
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Amenities
                    </Typography>
                    
                    <Box sx={{ mb: 2 }}>
                      <Grid container spacing={2} alignItems="center">
                        <Grid item xs={8} md={10}>
                          <TextField
                            fullWidth
                            label="Add Amenity"
                            value={amenityInput}
                            onChange={(e) => setAmenityInput(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addAmenity(values.amenities, setFieldValue);
                              }
                            }}
                          />
                        </Grid>
                        <Grid item xs={4} md={2}>
                          <Button
                            fullWidth
                            variant="outlined"
                            onClick={() => addAmenity(values.amenities, setFieldValue)}
                            disabled={!amenityInput.trim()}
                          >
                            Add
                          </Button>
                        </Grid>
                      </Grid>
                    </Box>
                    
                    {values.amenities.length > 0 && (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {values.amenities.map((amenity, index) => (
                          <Chip
                            key={index}
                            label={amenity}
                            onDelete={() => removeAmenity(index, values.amenities, setFieldValue)}
                            color="primary"
                            variant="outlined"
                          />
                        ))}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>

              {/* Action Buttons */}
              <Grid item xs={12}>
                <Paper sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                    <Button
                      variant="outlined"
                      startIcon={<CancelIcon />}
                      onClick={handleBack}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={<SaveIcon />}
                      disabled={isSubmitting || updateMutation.isLoading}
                    >
                      {isSubmitting || updateMutation.isLoading ? (
                        <CircularProgress size={20} sx={{ mr: 1 }} />
                      ) : null}
                      Save Changes
                    </Button>
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </Form>
        )}
      </Formik>
    </Container>
  );
}

export default PropertyEdit;