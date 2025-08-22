# Claimr - Warranty Management App

A mobile-first warranty management application built with React Native and Expo. Never lose track of warranties, return windows, or important product information again.

## 🚀 Features

### Core Features
- **Smart Receipt Scanning**: OCR-powered receipt processing with automatic data extraction
- **Warranty Tracking**: Monitor warranty expiration dates and return windows
- **Proactive Reminders**: Push notifications, email, and SMS alerts (Pro feature)
- **1-Click Claim Packets**: Generate complete warranty claim documents with PDF export
- **Multi-Input Support**: Camera, photo gallery, file upload, and manual entry

### Free Plan
- Up to 10 items
- Basic OCR extraction
- Push notifications
- 1 claim packet per month
- Manual email forwarding

### Pro Plan ($4.99/month or $39.99/year)
- Unlimited items
- Advanced OCR & extraction
- Email & SMS notifications
- Unlimited claim packets
- Bulk PDF import
- Data export (CSV + files)
- Priority customer support

## 🛠 Tech Stack

- **Frontend**: React Native with TypeScript, Expo SDK
- **Navigation**: React Navigation 6
- **State Management**: Zustand
- **Data Fetching**: React Query (placeholder)
- **UI Components**: Custom components with Expo Vector Icons
- **Notifications**: Expo Notifications
- **OCR**: Mock service (Google Cloud Vision/AWS Textract integration ready)
- **PDF Generation**: Expo Print
- **Backend**: Firebase/Supabase ready (using mocks for MVP)

## 📱 Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Expo CLI: `npm install -g @expo/cli`
- iOS Simulator (macOS) or Android Emulator

### Quick Start

1. **Clone and install dependencies**:
   ```bash
   cd Claimr
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm start
   ```

3. **Run on device/simulator**:
   ```bash
   # iOS (macOS only)
   npm run ios

   # Android  
   npm run android

   # Web (for development)
   npm run web
   ```

4. **Use Expo Go app** (alternative):
   - Install Expo Go on your mobile device
   - Scan the QR code from the terminal

## 🧪 Testing & Demo

### Demo Credentials
The app includes pre-configured demo data for easy testing:

**Login Credentials**:
- Email: `test@claimr.app`
- Password: `password123`

### Mock Data
The app initializes with sample warranty items including:
- Samsung 65" QLED TV (Best Buy)
- KitchenAid Stand Mixer (Home Depot)  
- iPhone 15 Pro (Apple Store)
- DeWalt Cordless Drill Set (Lowes)

### Testing Features

1. **Authentication Flow**:
   - Complete onboarding screens
   - Test login/signup with demo credentials
   - Permission requests for camera and notifications

2. **Item Management**:
   - Add new items via camera, gallery, or manual entry
   - OCR processing simulation (2-second delay)
   - View item details and warranty status
   - Generate and share claim packets

3. **Navigation & UI**:
   - Bottom tab navigation (Home, Library, Reminders, Profile)
   - Search and filter functionality in Library
   - Reminder timeline with urgency indicators
   - Pro plan upgrade flow

4. **Notifications** (requires physical device):
   - Grant notification permissions during onboarding
   - Schedule warranty expiry reminders
   - Test immediate notifications

## 🔧 Configuration

### Environment Setup
The app uses mock services by default. To integrate real services:

1. **Firebase Setup** (optional):
   - Create Firebase project
   - Add iOS/Android apps to project
   - Download config files
   - Update `app.json` with Firebase configuration

2. **OCR Services**:
   - Google Cloud Vision API key
   - AWS Textract credentials
   - Update `src/services/ocrService.ts`

3. **Notification Services**:
   - Firebase Cloud Messaging
   - SendGrid for email
   - Twilio for SMS
   - Update `src/services/notificationService.ts`

### App Configuration
Key settings in `app.json`:
- Bundle identifiers and app names
- Permission descriptions
- Notification icons and colors
- Plugin configurations

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Button.tsx
│   └── ItemCard.tsx
├── navigation/          # Navigation configuration
│   └── AppNavigator.tsx
├── screens/            # App screens
│   ├── OnboardingScreen.tsx
│   ├── AuthScreen.tsx
│   ├── HomeScreen.tsx
│   ├── AddItemScreen.tsx
│   ├── ItemDetailScreen.tsx
│   ├── LibraryScreen.tsx
│   ├── RemindersScreen.tsx
│   ├── ProfileScreen.tsx
│   ├── ClaimPacketScreen.tsx
│   └── PaywallScreen.tsx
├── services/           # API and external services
│   ├── ocrService.ts
│   └── notificationService.ts
├── store/              # State management
│   ├── authStore.ts
│   └── appStore.ts
├── types/              # TypeScript definitions
│   └── index.ts
├── utils/              # Utilities and helpers
│   └── theme.ts
└── hooks/              # Custom React hooks (future)
```

## 🎨 Design System

### Colors
- **Primary**: #4F46E5 (Indigo)
- **Secondary**: #7C3AED (Purple)
- **Success**: #10B981 (Emerald)
- **Warning**: #F59E0B (Amber)
- **Error**: #EF4444 (Red)

### Typography
- **Headings**: Bold, various sizes
- **Body**: 16px regular weight
- **Captions**: 12px for metadata

### Components
- **Buttons**: Primary, secondary, outline, danger variants
- **Cards**: Warranty items, reminders, stats
- **Forms**: Consistent input styling with validation states

## 🔒 Privacy & Security

- **Local Storage**: Sensitive data encrypted at rest
- **Network**: All API calls use HTTPS
- **Permissions**: Minimal required permissions requested
- **Data Export**: Users can export all their data
- **Account Deletion**: Complete data removal option

## 🚀 Deployment

### Expo Application Services (EAS)

1. **Install EAS CLI**:
   ```bash
   npm install -g eas-cli
   ```

2. **Configure EAS**:
   ```bash
   eas login
   eas build:configure
   ```

3. **Build for stores**:
   ```bash
   # iOS App Store
   eas build --platform ios --profile production

   # Google Play Store  
   eas build --platform android --profile production
   ```

4. **Submit to stores**:
   ```bash
   eas submit --platform ios
   eas submit --platform android
   ```

## 📈 Analytics & Monitoring

The app is configured for:
- **Crash Reporting**: Sentry integration ready
- **Analytics**: PostHog/Amplitude tracking points
- **Performance**: React Native performance monitoring
- **User Feedback**: In-app feedback collection

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

- **Documentation**: Check the `/docs` folder for detailed guides
- **Issues**: Report bugs via GitHub Issues
- **Feature Requests**: Use GitHub Discussions
- **Email**: support@claimr.app (placeholder)

---

**Built with ❤️ for warranty management**
