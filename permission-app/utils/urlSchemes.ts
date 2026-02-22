// URL Schemes for different external apps
export const URL_SCHEMES = {
  // Phone and SMS
  PHONE: 'tel:',
  SMS: 'sms:',
  
  // Social and Messaging
  WHATSAPP: 'whatsapp://',
  TELEGRAM: 'tg://',
  SIGNAL: 'sgnl://',
  
  // Email
  MAILTO: 'mailto:',
  GMAIL: 'googlegmail://',
  OUTLOOK: 'ms-outlook://',
  
  // Video Calling
  FACETIME: 'facetime:',
  SKYPE: 'skype:',
  ZOOM: 'zoomus://',
  
  // Social Media
  TWITTER: 'twitter://',
  FACEBOOK: 'fb://',
  INSTAGRAM: 'instagram://',
  LINKEDIN: 'linkedin://',
} as const;

// App Store URLs for fallback when app is not installed
export const APP_STORE_URLS = {
  WHATSAPP: {
    ios: 'https://apps.apple.com/app/whatsapp-messenger/id310633997',
    android: 'https://play.google.com/store/apps/details?id=com.whatsapp',
  },
  TELEGRAM: {
    ios: 'https://apps.apple.com/app/telegram-messenger/id686449807',
    android: 'https://play.google.com/store/apps/details?id=org.telegram.messenger',
  },
  SIGNAL: {
    ios: 'https://apps.apple.com/app/signal-private-messenger/id874139669',
    android: 'https://play.google.com/store/apps/details?id=org.thoughtcrime.securesms',
  },
} as const;

// Web fallback URLs
export const WEB_FALLBACKS = {
  WHATSAPP: 'https://wa.me/',
  TELEGRAM: 'https://t.me/',
  GMAIL: 'https://mail.google.com/mail/',
  OUTLOOK: 'https://outlook.live.com/',
} as const;