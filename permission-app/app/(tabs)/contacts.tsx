import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { useState } from 'react';
import * as Contacts from 'expo-contacts';
import PermissionButton from '../../components/PermissionButton';
import PermissionFallback from '../../components/PermissionFallback';
import ContactActions from '../../components/ContactActions';
import { requestContactsPermission } from '../../services/permissions';

export default function ContactsScreen() {
  const [contacts, setContacts] = useState<Contacts.Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contacts.Contact[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedContact, setSelectedContact] = useState<Contacts.Contact | null>(null);
  const [selectedContacts, setSelectedContacts] = useState<Contacts.Contact[]>([]);
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [showSelectedView, setShowSelectedView] = useState(false);
  const [blocked, setBlocked] = useState(false);

  // Search contacts by name only
  function searchContacts(query: string) {
    setSearchQuery(query);
    
    if (query.trim() === '') {
      setFilteredContacts(contacts);
      return;
    }

    const filtered = contacts.filter(contact => {
      const name = contact.name?.toLowerCase() || '';
      const firstName = contact.firstName?.toLowerCase() || '';
      const lastName = contact.lastName?.toLowerCase() || '';
      
      const searchTerm = query.toLowerCase();
      
      return (
        name.includes(searchTerm) ||
        firstName.includes(searchTerm) ||
        lastName.includes(searchTerm)
      );
    });

    setFilteredContacts(filtered);
  }

  // Toggle multi-select mode
  function toggleMultiSelectMode() {
    setMultiSelectMode(!multiSelectMode);
    setSelectedContacts([]);
    setShowSelectedView(false);
    // Clear search when toggling multi-select
    if (!multiSelectMode) {
      setSearchQuery('');
      setFilteredContacts(contacts);
    }
  }

  // Handle contact selection
  function handleContactSelection(contact: Contacts.Contact) {
    if (multiSelectMode) {
      const isSelected = selectedContacts.some(c => 
        (c.name === contact.name && c.phoneNumbers?.[0]?.number === contact.phoneNumbers?.[0]?.number)
      );
      
      if (isSelected) {
        setSelectedContacts(selectedContacts.filter(c => 
          !(c.name === contact.name && c.phoneNumbers?.[0]?.number === contact.phoneNumbers?.[0]?.number)
        ));
      } else {
        setSelectedContacts([...selectedContacts, contact]);
      }
    } else {
      setSelectedContact(contact);
    }
  }

  // Check if contact is selected
  function isContactSelected(contact: Contacts.Contact): boolean {
    return selectedContacts.some(c => 
      (c.name === contact.name && c.phoneNumbers?.[0]?.number === contact.phoneNumbers?.[0]?.number)
    );
  }

  // Bulk actions for multiple contacts
  async function openMultipleInApp(appType: 'phone' | 'messages' | 'email') {
    const { ExternalAppService } = await import('../../services/externalApps');
    
    // Filter contacts that have the required data
    let validContacts = [];
    
    switch (appType) {
      case 'phone':
      case 'messages':
        validContacts = selectedContacts.filter(contact => 
          contact.phoneNumbers?.[0]?.number
        );
        break;
      case 'email':
        validContacts = selectedContacts.filter(contact => 
          contact.emails?.[0]?.email
        );
        break;
    }

    if (validContacts.length === 0) {
      Alert.alert('No Valid Contacts', `No contacts have ${appType === 'email' ? 'email addresses' : 'phone numbers'} for this action.`);
      return;
    }

    // Show confirmation
    const actionName = appType === 'phone' ? 'call' : appType === 'messages' ? 'message' : 'email';
    
    Alert.alert(
      'Confirm Bulk Action',
      `Are you sure you want to ${actionName} ${validContacts.length} contacts?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Yes', 
          onPress: async () => {
            // Perform bulk action
            for (let i = 0; i < validContacts.length; i++) {
              const contact = validContacts[i];
              const phoneNumber = contact.phoneNumbers?.[0]?.number;
              const email = contact.emails?.[0]?.email;
              
              try {
                switch (appType) {
                  case 'phone':
                    if (phoneNumber) {
                      await ExternalAppService.openDialer(phoneNumber);
                    }
                    break;
                  case 'messages':
                    if (phoneNumber) {
                      await ExternalAppService.openMessages(phoneNumber);
                    }
                    break;
                  case 'email':
                    if (email) {
                      await ExternalAppService.openEmail(email);
                    }
                    break;
                }
                
                // Add delay between actions
                if (i < validContacts.length - 1) {
                  await new Promise(resolve => setTimeout(resolve, 1000));
                }
              } catch (error) {
                console.error(`Error opening ${appType} for ${contact.name}:`, error);
              }
            }
            
            Alert.alert('Success', `Successfully opened ${appType} for ${validContacts.length} contacts!`);
          }
        }
      ]
    );
  }

  // Load contacts
  async function loadContacts() {
    const res = await requestContactsPermission();

    if (res.status !== 'granted') {
      if (!res.canAskAgain) setBlocked(true);
      return;
    }

    const data = await Contacts.getContactsAsync({
      fields: [
        Contacts.Fields.PhoneNumbers,
        Contacts.Fields.Emails,
        Contacts.Fields.FirstName,
        Contacts.Fields.LastName,
      ],
    });

    setContacts(data.data);
    setFilteredContacts(data.data); // Initialize filtered contacts
  }

  // MULTI-SELECT VIEW
  if (showSelectedView && selectedContacts.length > 0) {
    return (
      <View style={styles.selectedContainer}>
        <View style={styles.multiSelectHeader}>
          <Text style={styles.multiSelectTitle}>
            {selectedContacts.length} Contact{selectedContacts.length > 1 ? 's' : ''} Selected
          </Text>
          <TouchableOpacity 
            style={styles.clearButton}
            onPress={() => setSelectedContacts([])}
          >
            <Text style={styles.clearButtonText}>Clear All</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={selectedContacts}
          keyExtractor={(item, index) => `selected-${index}`}
          style={styles.selectedContactsList}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.selectedContactItem}>
              <View style={styles.avatarSmall}>
                <Text style={styles.avatarText}>
                  {item.name?.[0]?.toUpperCase() || 'U'}
                </Text>
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{item.name || 'Unknown'}</Text>
                <Text style={styles.contactPhone}>
                  {item.phoneNumbers?.[0]?.number || 'No number'}
                </Text>
                {item.emails?.[0]?.email && (
                  <Text style={styles.contactEmail}>
                    {item.emails[0].email}
                  </Text>
                )}
              </View>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => handleContactSelection(item)}
              >
                <Text style={styles.removeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
        />

        <View style={styles.actionsSection}>
          <Text style={styles.bulkActionTitle}>Bulk Actions</Text>
          <Text style={styles.bulkActionSubtitle}>
            Perform actions on all {selectedContacts.length} selected contacts
          </Text>
          <View style={styles.bulkActionsGrid}>
            <TouchableOpacity 
              style={styles.bulkActionButton}
              onPress={() => openMultipleInApp('phone')}
            >
              <Text style={styles.bulkActionIcon}>📞</Text>
              <Text style={styles.bulkActionText}>Call All</Text>
              <Text style={styles.bulkActionCount}>
                ({selectedContacts.filter(c => c.phoneNumbers?.[0]?.number).length})
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.bulkActionButton}
              onPress={() => openMultipleInApp('messages')}
            >
              <Text style={styles.bulkActionIcon}>💬</Text>
              <Text style={styles.bulkActionText}>Message All</Text>
              <Text style={styles.bulkActionCount}>
                ({selectedContacts.filter(c => c.phoneNumbers?.[0]?.number).length})
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.bulkActionButton}
              onPress={() => openMultipleInApp('email')}
            >
              <Text style={styles.bulkActionIcon}>📧</Text>
              <Text style={styles.bulkActionText}>Email All</Text>
              <Text style={styles.bulkActionCount}>
                ({selectedContacts.filter(c => c.emails?.[0]?.email).length})
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.backButtonContainer}>
          <PermissionButton
            title="← Back to Contact List"
            onPress={() => setShowSelectedView(false)}
          />
        </View>
      </View>
    );
  }

  // SELECTED CONTACT VIEW
  if (selectedContact) {
    const phone = selectedContact.phoneNumbers?.[0]?.number ?? 'No number';
    const email = selectedContact.emails?.[0]?.email ?? null;

    return (
      <View style={styles.selectedContainer}>
        <View style={styles.selectedCard}>
          <View style={styles.contactHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {selectedContact.name?.[0]?.toUpperCase() || 'U'}
              </Text>
            </View>
            <Text style={styles.selectedName}>{selectedContact.name || 'Unknown Contact'}</Text>
            <Text style={styles.selectedPhone}>{phone}</Text>
            {email && <Text style={styles.selectedEmail}>{email}</Text>}
          </View>

          <View style={styles.actionsSection}>
            <ContactActions contact={selectedContact} />
          </View>

          <View style={styles.backButtonContainer}>
            <PermissionButton
              title="← Back to Contacts"
              onPress={() => setSelectedContact(null)}
            />
          </View>
        </View>
      </View>
    );
  }

  // Permission blocked
  if (blocked) {
    return (
      <PermissionFallback message="Contacts permission is blocked. Enable it from settings." />
    );
  }

  // CONTACT LIST SCREEN
  return (
    <View style={styles.listContainer}>
      <View style={styles.headerSection}>
        <Text style={styles.header}>Contacts</Text>

        <View style={styles.buttonRow}>
          <PermissionButton
            title="Select Contact"
            onPress={loadContacts}
          />
          
          {contacts.length > 0 && (
            <TouchableOpacity
              style={[
                styles.multiSelectToggle,
                multiSelectMode && styles.multiSelectToggleActive
              ]}
              onPress={toggleMultiSelectMode}
            >
              <Text style={[
                styles.multiSelectToggleText,
                multiSelectMode && styles.multiSelectToggleTextActive
              ]}>
                {multiSelectMode ? '✓ Multi-Select' : 'Multi-Select'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {multiSelectMode && (
          <View style={styles.multiSelectInfo}>
            <Text style={styles.multiSelectInfoText}>
              Tap contacts to select • {selectedContacts.length} selected
            </Text>
            {selectedContacts.length > 0 && (
              <TouchableOpacity
                style={styles.viewSelectedButton}
                onPress={() => setShowSelectedView(true)}
              >
                <Text style={styles.viewSelectedButtonText}>
                  View Selected ({selectedContacts.length})
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {contacts.length > 0 && (
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search contacts by name..."
              value={searchQuery}
              onChangeText={searchContacts}
              clearButtonMode="while-editing"
              autoCapitalize="words"
              autoCorrect={false}
            />
          </View>
        )}
      </View>

      {contacts.length > 0 && (
        <FlatList
          data={filteredContacts}
          keyExtractor={(item, index) => {
            const uniqueKey = item.name || 
                             item.firstName || 
                             item.phoneNumbers?.[0]?.number || 
                             `contact-${index}`;
            return `${uniqueKey}-${index}`;
          }}
          contentContainerStyle={styles.contactListContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {searchQuery ? `No contacts found for "${searchQuery}"` : 'No contacts available'}
              </Text>
            </View>
          )}
          renderItem={({ item }) => {
            const phone = item.phoneNumbers?.[0]?.number ?? 'No number';
            const email = item.emails?.[0]?.email;
            const isSelected = isContactSelected(item);

            return (
              <TouchableOpacity
                style={[
                  styles.contactCard,
                  isSelected && styles.contactCardSelected
                ]}
                onPress={() => handleContactSelection(item)}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.avatarSmall,
                  isSelected && styles.avatarSelected
                ]}>
                  <Text style={styles.avatarText}>
                    {item.name?.[0]?.toUpperCase() || 'U'}
                  </Text>
                </View>

                <View style={styles.contactTextContainer}>
                  <Text style={[
                    styles.contactName,
                    isSelected && styles.contactNameSelected
                  ]}>
                    {item.name || 'Unknown Contact'}
                  </Text>
                  <Text style={styles.contactPhone}>{phone}</Text>
                  {email && (
                    <Text style={styles.contactEmail}>{email}</Text>
                  )}
                </View>

                {multiSelectMode && (
                  <View style={styles.selectionIndicator}>
                    <View style={[
                      styles.checkbox,
                      isSelected && styles.checkboxSelected
                    ]}>
                      {isSelected && (
                        <Text style={styles.checkmark}>✓</Text>
                      )}
                    </View>
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  listContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },

  headerSection: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },

  searchContainer: {
    marginTop: 16,
  },

  searchInput: {
    height: 44,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },

  header: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
    color: '#111827',
  },

  contactListContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 20,
  },

  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },

  emptyText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },

  selectedContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },

  selectedCard: {
    flex: 1,
    padding: 20,
  },

  contactHeader: {
    alignItems: 'center',
    paddingVertical: 30,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginBottom: 20,
  },

  selectedName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginTop: 16,
    textAlign: 'center',
  },

  selectedPhone: {
    fontSize: 18,
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
  },

  selectedEmail: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 4,
    textAlign: 'center',
  },

  actionsSection: {
    paddingVertical: 20,
  },

  backButtonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },

  contactCardSelected: {
    backgroundColor: '#dbeafe',
    borderColor: '#3b82f6',
    borderWidth: 2,
  },

  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  avatarSmall: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  avatarSelected: {
    backgroundColor: '#3b82f6',
  },

  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },

  contactTextContainer: {
    flex: 1,
  },

  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },

  contactNameSelected: {
    color: '#1d4ed8',
  },

  contactPhone: {
    fontSize: 14,
    color: '#6b7280',
  },

  contactEmail: {
    fontSize: 13,
    color: '#9ca3af',
    marginTop: 2,
  },

  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 16,
  },

  multiSelectToggle: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },

  multiSelectToggleActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },

  multiSelectToggleText: {
    color: '#374151',
    fontWeight: '600',
    fontSize: 14,
  },

  multiSelectToggleTextActive: {
    color: '#fff',
  },

  multiSelectInfo: {
    backgroundColor: '#eff6ff',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    alignItems: 'center',
  },

  multiSelectInfoText: {
    color: '#1d4ed8',
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },

  viewSelectedButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },

  viewSelectedButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },

  selectionIndicator: {
    marginLeft: 12,
  },

  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#d1d5db',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkboxSelected: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },

  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },

  multiSelectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#f8fafc',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },

  multiSelectTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },

  clearButton: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },

  clearButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },

  selectedContactsList: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },

  selectedContactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },

  contactInfo: {
    flex: 1,
    marginLeft: 12,
  },

  removeButton: {
    backgroundColor: '#ef4444',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  removeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },

  bulkActionTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
    color: '#111827',
  },

  bulkActionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 16,
  },

  bulkActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
  },

  bulkActionButton: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    minWidth: 80,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },

  bulkActionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },

  bulkActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },

  bulkActionCount: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 2,
  },
});