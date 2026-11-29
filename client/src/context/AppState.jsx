import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

const AppContext = createContext(null);

const STORAGE_KEY = 'speak2sell_app_state_v2';

export const VALID_LANGUAGES = ['ta', 'hi', 'te', 'en'];
export const VALID_STEPS = ['voice', 'photo', 'listing', 'dashboard'];

export const INITIAL_PRODUCT_CARD = {
  id: 'p1',
  language: 'ta',
  name: '',
  category: '',
  quantity: null,
  unit: null,
  price: null,
  currency: 'INR',
  ingredients: [],
  location: '',
  photoUrl: null,
  status: 'collecting', // 'collecting' | 'confirmed'
};

export const DEMO_PRODUCT_CARD = {
  id: 'demo-ragi',
  language: 'en',
  name: 'Homemade ragi flour',
  category: 'Grains & Flour',
  quantity: 1,
  unit: 'kg',
  price: 80,
  currency: 'INR',
  ingredients: ['ragi'],
  location: 'Madurai',
  photoUrl: null,
  status: 'confirmed',
};

/**
 * Loads stored state from localStorage safely with schema checks
 */
function loadInitialState() {
  if (typeof window === 'undefined') {
    return {
      language: 'ta',
      productCard: { ...INITIAL_PRODUCT_CARD },
      photoUrl: null,
      listing: null,
      step: 'voice',
      hasSeenWelcome: false,
    };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        language: 'ta',
        productCard: { ...INITIAL_PRODUCT_CARD },
        photoUrl: null,
        listing: null,
        step: 'voice',
        hasSeenWelcome: false,
      };
    }

    const parsed = JSON.parse(raw);
    const validLanguage = VALID_LANGUAGES.includes(parsed?.language) ? parsed.language : 'ta';
    const validStep = VALID_STEPS.includes(parsed?.step) ? parsed.step : 'voice';

    const mergedProductCard = {
      ...INITIAL_PRODUCT_CARD,
      ...(parsed?.productCard || {}),
      language: validLanguage,
    };

    if (mergedProductCard.status === 'collecting' && !mergedProductCard.name) {
      mergedProductCard.quantity = null;
      mergedProductCard.unit = null;
      mergedProductCard.price = null;
    }

    return {
      language: validLanguage,
      productCard: mergedProductCard,
      photoUrl: parsed?.photoUrl || mergedProductCard.photoUrl || null,
      listing: parsed?.listing || null,
      step: validStep,
      hasSeenWelcome: Boolean(parsed?.hasSeenWelcome),
    };
  } catch (err) {
    console.warn('[AppState] Failed to parse localStorage state:', err);
    return {
      language: 'ta',
      productCard: { ...INITIAL_PRODUCT_CARD },
      photoUrl: null,
      listing: null,
      step: 'voice',
      hasSeenWelcome: false,
    };
  }
}

/**
 * Persist state safely to localStorage without crashing on large Base64 images
 */
function persistStateSafely(stateToSave) {
  if (typeof window === 'undefined') return;

  try {
    // Attempt normal serialization first
    const serialized = JSON.stringify(stateToSave);
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch (err) {
    // If QuotaExceededError or image is too large, strip large data URLs from localStorage
    console.warn('[AppState] LocalStorage quota hit or error. Stripping large image data from cache:', err.message);
    try {
      const sanitized = {
        ...stateToSave,
        photoUrl: null, // kept in memory, stripped from disk
        productCard: {
          ...stateToSave.productCard,
          photoUrl: null,
        },
        listing: stateToSave.listing
          ? {
              ...stateToSave.listing,
              photoUrl: null,
            }
          : null,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
    } catch (e) {
      console.error('[AppState] Unable to write state to localStorage:', e);
    }
  }
}

export function AppProvider({ children }) {
  const initial = useMemo(() => loadInitialState(), []);

  const [language, setLanguageState] = useState(initial.language);
  const [productCard, setProductCardState] = useState(initial.productCard);
  const [photoUrl, setPhotoUrlState] = useState(initial.photoUrl);
  const [listing, setListingState] = useState(initial.listing);
  const [step, setStepState] = useState(initial.step);
  const [hasSeenWelcome, setHasSeenWelcomeState] = useState(initial.hasSeenWelcome);
  const [isDemoMode, setIsDemoMode] = useState(initial.productCard?.id === 'demo-ragi');

  // Synchronize productCard.photoUrl and photoUrl when appropriate
  const setPhotoUrl = useCallback((newPhoto) => {
    setPhotoUrlState(newPhoto);
    setProductCardState((prev) => ({
      ...prev,
      photoUrl: newPhoto,
    }));
  }, []);

  const setProductCard = useCallback((newCardOrFn) => {
    setProductCardState((prev) => {
      const next = typeof newCardOrFn === 'function' ? newCardOrFn(prev) : newCardOrFn;
      // If photoUrl was updated inside productCard, keep outer photoUrl in sync
      if (next?.photoUrl !== undefined && next?.photoUrl !== prev?.photoUrl) {
        setPhotoUrlState(next.photoUrl);
      }
      return next;
    });
  }, []);

  const setLanguage = useCallback((newLang) => {
    if (VALID_LANGUAGES.includes(newLang)) {
      setLanguageState(newLang);
      setProductCardState((prev) => ({
        ...prev,
        language: newLang,
      }));
    }
  }, []);

  const setStep = useCallback((newStep) => {
    if (VALID_STEPS.includes(newStep)) {
      setStepState(newStep);
    }
  }, []);

  const setListing = useCallback((newListing) => {
    setListingState(newListing);
  }, []);

  const setHasSeenWelcome = useCallback((seen) => {
    setHasSeenWelcomeState(Boolean(seen));
  }, []);

  // Reset product for a fresh workflow (keeps chosen language)
  const resetProduct = useCallback(() => {
    const blankCard = {
      ...INITIAL_PRODUCT_CARD,
      id: `p-${Date.now().toString(36)}`,
      language,
    };
    setProductCardState(blankCard);
    setPhotoUrlState(null);
    setListingState(null);
    setStepState('voice');
    setIsDemoMode(false);
  }, [language]);

  // Demo mode prefill
  const loadDemoProduct = useCallback((targetStep = 'photo') => {
    const demoCard = {
      ...DEMO_PRODUCT_CARD,
      language,
    };
    setProductCardState(demoCard);
    setPhotoUrlState(null);
    setListingState(null);
    setIsDemoMode(true);
    setHasSeenWelcomeState(true);
    setStepState(VALID_STEPS.includes(targetStep) ? targetStep : 'photo');
  }, [language]);

  // Persist state to localStorage on changes
  useEffect(() => {
    persistStateSafely({
      language,
      productCard,
      photoUrl,
      listing,
      step,
      hasSeenWelcome,
    });
  }, [language, productCard, photoUrl, listing, step, hasSeenWelcome]);

  const contextValue = useMemo(
    () => ({
      // Contract fields
      language,
      setLanguage,
      productCard,
      setProductCard,
      photoUrl,
      setPhotoUrl,
      listing,
      setListing,
      step,
      setStep,

      // Additional UI & Navigation helpers
      hasSeenWelcome,
      setHasSeenWelcome,
      resetProduct,
      loadDemoProduct,
      isDemoMode,
      setIsDemoMode,
    }),
    [
      language,
      setLanguage,
      productCard,
      setProductCard,
      photoUrl,
      setPhotoUrl,
      listing,
      setListing,
      step,
      setStep,
      hasSeenWelcome,
      setHasSeenWelcome,
      resetProduct,
      loadDemoProduct,
      isDemoMode,
    ]
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export default AppContext;
