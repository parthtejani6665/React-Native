// TypeScript definitions for external app integration

export interface ExternalApp {
  id: string;
  name: string;
  icon: string;
  urlScheme: string;
  webFallback?: string;
  appStoreUrl?: {
    ios: string;
    android: string;
  };
}

export interface ContactData {
  name?: string;
  firstName?: string;
  lastName?: string;
  phoneNumbers?: Array<{
    number?: string;
    label?: string;
  }>;
  emails?: Array<{
    email?: string;
    label?: string;
  }>;
}

export interface ExternalAppAction {
  id: string;
  name: string;
  icon: string;
  action: () => Promise<boolean>;
  available: boolean;
}

export interface DeepLinkOptions {
  phoneNumber?: string;
  email?: string;
  message?: string;
  subject?: string;
  body?: string;
}

export type AppType = 'dialer' | 'messages' | 'whatsapp' | 'email' | 'telegram' | 'signal';

export interface AppAvailability {
  [key: string]: boolean;
}