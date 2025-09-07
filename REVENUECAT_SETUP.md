# RevenueCat Integration Setup

This app now includes RevenueCat integration for handling in-app purchases and subscriptions. Here's how to set it up:

## 1. RevenueCat Dashboard Setup

1. Go to [RevenueCat Dashboard](https://app.revenuecat.com/)
2. Create a new project or use an existing one
3. Add your iOS and Android apps
4. Configure your products and offerings

## 2. Environment Variables

Add these environment variables to your `.env` file:

```env
EXPO_PUBLIC_REVENUECAT_IOS_KEY=your_ios_api_key_here
EXPO_PUBLIC_REVENUECAT_ANDROID_KEY=your_android_api_key_here
```

Replace `your_ios_api_key_here` and `your_android_api_key_here` with your actual RevenueCat API keys.

## 3. App Store Connect / Google Play Console

### iOS (App Store Connect)
1. Create your subscription products
2. Set up subscription groups
3. Configure pricing and availability

### Android (Google Play Console)
1. Create subscription products
2. Set up subscription offers
3. Configure pricing and availability

## 4. RevenueCat Product Configuration

In your RevenueCat dashboard:

1. **Create Products:**
   - `monthly` - Monthly subscription
   - `yearly` - Yearly subscription

2. **Create Entitlements:**
   - `premium` - Premium access entitlement

3. **Create Offerings:**
   - `premium` - Main offering with monthly and yearly packages

## 5. Testing

### Sandbox Testing (iOS)
- Use sandbox test accounts from App Store Connect
- Test purchases in development builds

### Testing (Android)
- Use test accounts from Google Play Console
- Test purchases in development builds

## 6. Current Implementation

The app now includes:

### First-Time Free Access
- Users can use the "Start Fasting" feature once for free
- After the first use, the paywall appears

### Paywall Features
- 7-day free trial option
- Monthly subscription ($4.99)
- Yearly subscription ($47.99) - 20% savings
- Restore purchases functionality

### Premium Features
- Unlimited fasting sessions
- Advanced analytics & insights
- Custom fasting schedules
- Weight tracking & trends
- Smart reminders
- Export data
- Priority support

## 7. Code Structure

### Key Files:
- `utils/revenuecat.ts` - RevenueCat integration functions
- `hooks/subscription-context.ts` - Subscription state management
- `components/PremiumGate.tsx` - Paywall component
- `components/FastingTimer.tsx` - Fasting timer with paywall logic

### Key Functions:
- `initializeRevenueCat()` - Initialize RevenueCat SDK
- `purchasePackage()` - Handle package purchases
- `restorePurchases()` - Restore previous purchases
- `canStartFasting()` - Check if user can start fasting
- `markFastingUsed()` - Mark fasting feature as used

## 8. Demo Mode

If RevenueCat API keys are not configured, the app will run in demo mode:
- Uses local storage for subscription data
- Simulates purchase flows
- Perfect for development and testing

## 9. Production Deployment

Before deploying to production:

1. Replace placeholder API keys with real ones
2. Test all purchase flows
3. Verify subscription validation
4. Test restore purchases functionality
5. Ensure proper error handling

## 10. Troubleshooting

### Common Issues:
- **"RevenueCat not configured"** - Check your API keys
- **"Purchase failed"** - Verify product configuration in RevenueCat
- **"No offerings found"** - Check your RevenueCat offerings setup

### Debug Logs:
The app includes comprehensive logging for debugging:
- RevenueCat initialization status
- Purchase success/failure
- Subscription state changes
- Feature usage tracking

## 11. Next Steps

1. Set up your RevenueCat dashboard
2. Configure your products and offerings
3. Add your API keys to environment variables
4. Test the purchase flow
5. Deploy to production

For more information, visit the [RevenueCat Documentation](https://docs.revenuecat.com/).
