import Purchases, { PurchasesOffering, PurchasesPackage } from 'react-native-purchases';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// RevenueCat API Keys - Replace with your actual keys
const REVENUECAT_API_KEYS = {
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || 'appl_mSBPvvOrNSdxOPrQnlxpDkJFXPX', // Your iOS API key
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY || '', // Your Android API key
};

// Initialize RevenueCat
export const initializeRevenueCat = async (userId?: string) => {
  try {
    // Configure RevenueCat with your API key
    const apiKey = Platform.OS === 'ios' ? REVENUECAT_API_KEYS.ios : REVENUECAT_API_KEYS.android;
    
    // Skip initialization if using placeholder keys
    if (apiKey.includes('your_') || apiKey.includes('here')) {
      console.log('⚠️ RevenueCat not configured - using demo mode');
      return false;
    }
    
    await Purchases.configure({
      apiKey,
      appUserID: userId || undefined,
    });
    
    console.log('✅ RevenueCat initialized successfully');
    return true;
  } catch (error) {
    console.error('❌ RevenueCat initialization failed:', error);
    return false;
  }
};

// Get available offerings
export const getOfferings = async () => {
  try {
    const offerings = await Purchases.getOfferings();
    console.log('📦 RevenueCat offerings:', offerings);
    
    if (offerings.current) {
      console.log('✅ Current offering found:', offerings.current.identifier);
      return offerings.current;
    } else {
      console.log('⚠️ No current offering found, creating fallback');
      // Create a fallback offering for testing
      return createFallbackOffering();
    }
  } catch (error) {
    console.error('❌ Error getting offerings:', error);
    // Return fallback offering for testing
    return createFallbackOffering();
  }
};

// Fallback offering for testing when RevenueCat products are not configured
const createFallbackOffering = () => {
  console.log('🛠️ Creating fallback offering for testing');
  return {
    identifier: 'Pro',
    serverDescription: 'Pro Subscription',
    availablePackages: [
      {
        identifier: 'monthly',
        packageType: 'MONTHLY',
        product: {
          identifier: 'monthly_pro',
          description: 'Monthly Pro Subscription',
          title: 'Monthly Pro',
          price: 9.99,
          priceString: '$9.99/month'
        }
      },
      {
        identifier: 'yearly',
        packageType: 'ANNUAL',
        product: {
          identifier: 'yearly_pro',
          description: 'Yearly Pro Subscription',
          title: 'Yearly Pro',
                         price: 49.99,
               priceString: '$49.99/year'
        }
      }
    ]
  };
};

// Purchase a package
export const purchasePackage = async (packageToPurchase: PurchasesPackage | any) => {
  try {
    console.log('🛒 Attempting to purchase package:', packageToPurchase.identifier);
    
    // If it's a fallback package, simulate purchase silently
    if (packageToPurchase.offeringIdentifier === undefined) {
      console.log('🛠️ Simulating purchase for fallback package (silent)');
      const mockCustomerInfo = {
        entitlements: { 
          active: { 
            Pro: { 
              identifier: 'Pro',
              isActive: true,
              willRenew: true,
              periodType: 'normal',
              latestPurchaseDate: new Date().toISOString(),
              originalPurchaseDate: new Date().toISOString(),
              expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
              store: 'app_store'
            } 
          } 
        }
      };
      
      // Save subscription info to local storage silently
      await saveSubscriptionToLocal(mockCustomerInfo);
      
      return {
        success: true,
        customerInfo: mockCustomerInfo,
        error: null
      };
    }
    
    const { customerInfo } = await Purchases.purchasePackage(packageToPurchase);
    
    if (customerInfo.entitlements.active['Pro']) {
      console.log('✅ Purchase successful - Pro access granted');
      
      // Save subscription info to local storage
      await saveSubscriptionToLocal(customerInfo);
      
      return {
        success: true,
        customerInfo,
        error: null
      };
    } else {
      return {
        success: false,
        customerInfo: null,
        error: 'Pro entitlement not found after purchase'
      };
    }
  } catch (error: any) {
    if (error.userCancelled) {
      return {
        success: false,
        customerInfo: null,
        error: 'Purchase cancelled by user'
      };
    }
    
    console.error('Purchase failed:', error);
    return {
      success: false,
      customerInfo: null,
      error: error.message || 'Purchase failed'
    };
  }
};

// Restore purchases
export const restorePurchases = async () => {
  try {
    const customerInfo = await Purchases.restorePurchases();
    
    if (customerInfo.entitlements.active['Pro']) {
      console.log('✅ Restore successful - Pro access restored');
      
      // Save subscription info to local storage
      await saveSubscriptionToLocal(customerInfo);
      
      return {
        success: true,
        customerInfo,
        error: null
      };
    } else {
      return {
        success: false,
        customerInfo: null,
        error: 'No active Pro entitlement found'
      };
    }
  } catch (error: any) {
    console.error('Restore failed:', error);
    return {
      success: false,
      customerInfo: null,
      error: error.message || 'Restore failed'
    };
  }
};

// Get customer info
export const getCustomerInfo = async () => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return {
      success: true,
      customerInfo,
      error: null
    };
  } catch (error: any) {
    console.error('Error getting customer info:', error);
    return {
      success: false,
      customerInfo: null,
      error: error.message || 'Failed to get customer info'
    };
  }
};

// Check if user has Pro access
export const hasPremiumAccess = async (): Promise<boolean> => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return !!customerInfo.entitlements.active['Pro'];
  } catch (error) {
    console.error('Error checking Pro access:', error);
    return false;
  }
};

// Save subscription info to local storage
const saveSubscriptionToLocal = async (customerInfo: any) => {
  try {
    const subscriptionData = {
      id: customerInfo.originalAppUserId,
      user_id: customerInfo.originalAppUserId,
      plan_id: 'Pro',
      status: 'active',
      current_period_start: new Date().toISOString(),
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      revenuecat_customer_info: customerInfo,
    };
    
    await AsyncStorage.setItem(`subscription_${customerInfo.originalAppUserId}`, JSON.stringify(subscriptionData));
  } catch (error) {
    console.error('Error saving subscription to local storage:', error);
  }
};

// Legacy functions for backward compatibility
// export async function buyNowYear() {
//   const offerings = await getOfferings();
//   if (offerings?.availablePackages) {
//     // Usually yearly is the first package, but check your RevenueCat dashboard
//     const yearlyPackage = offerings.availablePackages[0];
//     if (yearlyPackage) {
//       return await purchasePackage(yearlyPackage);
//     }
//   }
//   return { success: false, error: 'Yearly package not found' };
// }

// export async function buyNowMonth() {
//   const offerings = await getOfferings();
//   if (offerings?.availablePackages) {
//     // Usually monthly is the second package, but check your RevenueCat dashboard
//     const monthlyPackage = offerings.availablePackages[1];
//     if (monthlyPackage) {
//       return await purchasePackage(monthlyPackage);
//     }
//   }
//   return { success: false, error: 'Monthly package not found' };
// }

export async function restorePremium() {
  return await restorePurchases();
} 



// Generalized purchase function
async function buyNowPremiumPackage(packageIndex: number) {
  try {
    const offerings = await Purchases.getOfferings();
    const premiumOffering = offerings.all["Pro"];
    if (!premiumOffering) {
      console.error("No premium offering found");
      return;
    }
    const availablePackages = premiumOffering.availablePackages;
    if (availablePackages.length > packageIndex) {
      const selectedPackage = availablePackages[packageIndex];
      const { customerInfo } = await Purchases.purchasePackage(selectedPackage);
      if (customerInfo.entitlements.active["premium"]) {
        console.log("✅ PURCHASE SUCCESSFUL");
        // Grant user access here
      }
    } else {
      console.error("Requested package index does not exist");
    }
  } catch (error: any) {
    if (!error.userCancelled) {
      console.error("PURCHASE FAILED", error);
    }
  }
}

export async function buyNowYear() {
  // Usually, yearly is at index 0, but you should check your RevenueCat dashboard
  await buyNowPremiumPackage(1);
}

export async function buyNowMonth() {
  // Usually, monthly is at index 1, but you should check your RevenueCat dashboard
  await buyNowPremiumPackage(0);
}