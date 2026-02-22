import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { ExternalAppService, ExternalAppOptions } from '../services/externalApps';

interface ContactActionsProps {
  contact: {
    name?: string;
    phoneNumbers?: Array<{ number?: string }>;
    emails?: Array<{ email?: string }>;
  };
  style?: any;
}

interface ExternalApp {
  id: string;
  name: string;
  icon: string;
  action: () => Promise<boolean>;
}

export default function ContactActions({ contact, style }: ContactActionsProps) {
  const [availableApps, setAvailableApps] = useState<ExternalApp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAvailableApps();
  }, [contact]);

  async function loadAvailableApps() {
    setLoading(true);
    
    const options: ExternalAppOptions = {
      name: contact.name,
      phoneNumber: contact.phoneNumbers?.[0]?.number,
      email: contact.emails?.[0]?.email,
    };

    try {
      const apps = await ExternalAppService.getAvailableApps(options);
      setAvailableApps(apps);
    } catch (error) {
      console.error('Error loading available apps:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAppPress(app: ExternalApp) {
    try {
      // Show visual feedback
      console.log(`Opening ${app.name}...`);
      const success = await app.action();
      if (success) {
        console.log(`Successfully opened ${app.name}`);
      }
    } catch (error) {
      console.error(`Error opening ${app.name}:`, error);
    }
  }

  if (loading) {
    return (
      <View style={[styles.container, style]}>
        <Text style={styles.loadingText}>Loading apps...</Text>
      </View>
    );
  }

  if (availableApps.length === 0) {
    return (
      <View style={[styles.container, style]}>
        <Text style={styles.noAppsText}>No external apps available</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.title}>Choose an app to open this contact</Text>
      
      <View style={styles.appsGrid}>
        {availableApps.map((app) => (
          <TouchableOpacity
            key={app.id}
            style={styles.appButton}
            onPress={() => handleAppPress(app)}
            activeOpacity={0.7}
          >
            <View style={styles.appIconContainer}>
              <Text style={styles.appIcon}>{app.icon}</Text>
            </View>
            <Text style={styles.appName}>{app.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <Text style={styles.helpText}>
        Tap any app to open this contact directly
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
  },
  
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 24,
    textAlign: 'center',
    color: '#111827',
  },
  
  appsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 20,
  },
  
  appButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    minWidth: 100,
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
  
  appIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  
  appIcon: {
    fontSize: 28,
  },
  
  appName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },
  
  helpText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 24,
    paddingHorizontal: 20,
  },
  
  loadingText: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 16,
    paddingVertical: 40,
  },
  
  noAppsText: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 16,
    paddingVertical: 40,
  },
});