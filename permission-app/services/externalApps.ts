import * as Linking from 'expo-linking';
import { Alert } from 'react-native';

export interface ExternalAppOptions {
  phoneNumber?: string;
  email?: string;
  message?: string;
  name?: string;
}

export class ExternalAppService {
  // Open phone dialer with contact number
  static async openDialer(phoneNumber: string): Promise<boolean> {
    try {
      const url = `tel:${phoneNumber}`;
      const canOpen = await Linking.canOpenURL(url);
      
      if (canOpen) {
        await Linking.openURL(url);
        return true;
      } else {
        Alert.alert('Error', 'Cannot open phone dialer');
        return false;
      }
    } catch (error) {
      console.error('Error opening dialer:', error);
      Alert.alert('Error', 'Failed to open phone dialer');
      return false;
    }
  }

  // Open SMS app with contact number
  static async openMessages(phoneNumber: string, message?: string): Promise<boolean> {
    try {
      const url = message 
        ? `sms:${phoneNumber}?body=${encodeURIComponent(message)}`
        : `sms:${phoneNumber}`;
      
      const canOpen = await Linking.canOpenURL(url);
      
      if (canOpen) {
        await Linking.openURL(url);
        return true;
      } else {
        Alert.alert('Error', 'Cannot open messaging app');
        return false;
      }
    } catch (error) {
      console.error('Error opening messages:', error);
      Alert.alert('Error', 'Failed to open messaging app');
      return false;
    }
  }

  // Open WhatsApp with contact number
  static async openWhatsApp(phoneNumber: string, message?: string): Promise<boolean> {
    try {
      // Remove any non-numeric characters and format for WhatsApp
      const cleanNumber = phoneNumber.replace(/[^\d]/g, '');
      
      const whatsappUrl = message
        ? `whatsapp://send?phone=${cleanNumber}&text=${encodeURIComponent(message)}`
        : `whatsapp://send?phone=${cleanNumber}`;
      
      const canOpen = await Linking.canOpenURL(whatsappUrl);
      
      if (canOpen) {
        await Linking.openURL(whatsappUrl);
        return true;
      } else {
        // Fallback to WhatsApp Web
        const webUrl = message
          ? `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`
          : `https://wa.me/${cleanNumber}`;
        
        await Linking.openURL(webUrl);
        return true;
      }
    } catch (error) {
      console.error('Error opening WhatsApp:', error);
      Alert.alert('Error', 'Failed to open WhatsApp');
      return false;
    }
  }

  // Open email app with contact email
  static async openEmail(email: string, subject?: string, body?: string): Promise<boolean> {
    try {
      let url = `mailto:${email}`;
      const params = [];
      
      if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
      if (body) params.push(`body=${encodeURIComponent(body)}`);
      
      if (params.length > 0) {
        url += `?${params.join('&')}`;
      }
      
      const canOpen = await Linking.canOpenURL(url);
      
      if (canOpen) {
        await Linking.openURL(url);
        return true;
      } else {
        Alert.alert('Error', 'Cannot open email app');
        return false;
      }
    } catch (error) {
      console.error('Error opening email:', error);
      Alert.alert('Error', 'Failed to open email app');
      return false;
    }
  }

  // Check if specific app is available
  static async isAppAvailable(appScheme: string): Promise<boolean> {
    try {
      return await Linking.canOpenURL(appScheme);
    } catch (error) {
      console.error('Error checking app availability:', error);
      return false;
    }
  }

  // Get available external apps for a contact
  static async getAvailableApps(options: ExternalAppOptions) {
    const availableApps = [];

    // Always available
    if (options.phoneNumber) {
      availableApps.push({
        id: 'dialer',
        name: 'Phone',
        icon: '📞',
        action: () => this.openDialer(options.phoneNumber!),
      });

      availableApps.push({
        id: 'messages',
        name: 'Messages',
        icon: '💬',
        action: () => this.openMessages(options.phoneNumber!),
      });
    }

    if (options.email) {
      availableApps.push({
        id: 'email',
        name: 'Email',
        icon: '📧',
        action: () => this.openEmail(options.email!),
      });
    }

    // Check WhatsApp availability
    if (options.phoneNumber) {
      const whatsappAvailable = await this.isAppAvailable('whatsapp://');
      if (whatsappAvailable) {
        availableApps.push({
          id: 'whatsapp',
          name: 'WhatsApp',
          icon: '🟢',
          action: () => this.openWhatsApp(options.phoneNumber!),
        });
      }
    }

    return availableApps;
  }
}