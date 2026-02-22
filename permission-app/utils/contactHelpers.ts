// Helper functions for contact data processing

export function formatPhoneNumber(phoneNumber: string): string {
  // Remove all non-numeric characters
  const cleaned = phoneNumber.replace(/[^\d]/g, '');
  
  // Add country code if missing (assuming US +1 for demo)
  if (cleaned.length === 10) {
    return `+1${cleaned}`;
  }
  
  // If already has country code
  if (cleaned.length > 10 && !cleaned.startsWith('+')) {
    return `+${cleaned}`;
  }
  
  return phoneNumber;
}

export function extractContactInfo(contact: any) {
  return {
    name: contact.name || contact.firstName || 'Unknown Contact',
    phoneNumber: contact.phoneNumbers?.[0]?.number || null,
    email: contact.emails?.[0]?.email || null,
    displayName: contact.name || `${contact.firstName || ''} ${contact.lastName || ''}`.trim(),
  };
}

export function validatePhoneNumber(phoneNumber: string): boolean {
  // Basic phone number validation
  const cleaned = phoneNumber.replace(/[^\d]/g, '');
  return cleaned.length >= 10;
}

export function validateEmail(email: string): boolean {
  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function getContactInitials(contact: any): string {
  const name = contact.name || contact.firstName || 'U';
  const lastName = contact.lastName || '';
  
  if (lastName) {
    return `${name[0]}${lastName[0]}`.toUpperCase();
  }
  
  return name[0]?.toUpperCase() || 'U';
}

export function searchContacts(contacts: any[], query: string): any[] {
  if (!query.trim()) {
    return contacts;
  }

  const searchTerm = query.toLowerCase();
  
  return contacts.filter(contact => {
    const name = contact.name?.toLowerCase() || '';
    const firstName = contact.firstName?.toLowerCase() || '';
    const lastName = contact.lastName?.toLowerCase() || '';
    
    return (
      name.includes(searchTerm) ||
      firstName.includes(searchTerm) ||
      lastName.includes(searchTerm)
    );
  });
}