import { Property } from '../types';

const PROPERTY_TYPE_LABELS = {
  SINGLE_FAMILY: 'Single Family',
  MULTI_FAMILY: 'Multi Family',
  CONDO: 'Condo',
  COMMERCIAL: 'Commercial',
  APARTMENT: 'Apartment',
};

export const getPropertyTypeLabel = (property: Property): string => {
  console.log(`🔍 DEBUG - getPropertyTypeLabel for ${property.propertyId}:`);
  console.log('  🗂️ Metadata:', property.metadata);
  console.log('  📝 Property type in metadata.type:', property.metadata?.type);
  console.log('  🏷️ Standard type field:', property.type);
  
  // First try: Use metadata.type (the correct field!)
  const metadataType = property.metadata?.type;
  if (metadataType && PROPERTY_TYPE_LABELS[metadataType as keyof typeof PROPERTY_TYPE_LABELS]) {
    const displayType = PROPERTY_TYPE_LABELS[metadataType as keyof typeof PROPERTY_TYPE_LABELS];
    console.log(`✅ Using metadata.type: ${metadataType} → ${displayType}`);
    return displayType;
  }
  
  // Second try: Use standard property.type field as fallback
  if (property.type && PROPERTY_TYPE_LABELS[property.type as keyof typeof PROPERTY_TYPE_LABELS]) {
    const fallbackType = PROPERTY_TYPE_LABELS[property.type as keyof typeof PROPERTY_TYPE_LABELS];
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

export const getStatusColor = (status: Property['status']): 'success' | 'default' => {
  return status === 'ACTIVE' ? 'success' : 'default';
};