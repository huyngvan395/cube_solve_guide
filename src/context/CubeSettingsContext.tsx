import { createContext, useContext, useState, type ReactNode, type FC } from 'react';

export type BottomColor = 'white' | 'yellow';

interface CubeSettingsContextType {
  bottomColor: BottomColor;
  setBottomColor: (color: BottomColor) => void;
  getSetupWithBottomColor: (baseSetup?: string) => string;
}

const CubeSettingsContext = createContext<CubeSettingsContextType | undefined>(undefined);

export const CubeSettingsProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [bottomColor, setBottomColorState] = useState<BottomColor>(() => {
    try {
      const stored = localStorage.getItem('sub15_bottom_color');
      if (stored === 'white' || stored === 'yellow') return stored;
    } catch (e) {
      console.warn(e);
    }
    return 'white';
  });

  const setBottomColor = (color: BottomColor) => {
    setBottomColorState(color);
    try {
      localStorage.setItem('sub15_bottom_color', color);
    } catch (e) {
      console.warn(e);
    }
  };

  /**
   * Transforms an experimentalSetupAlg to respect the chosen bottom color:
   * - If bottomColor === 'white': prepend 'z2 ' so White moves from U to D, Yellow moves to U!
   * - If bottomColor === 'yellow': Yellow is naturally at D, White is naturally at U in cubing.js,
   *   so no 'z2' is needed.
   */
  const getSetupWithBottomColor = (baseSetup = ''): string => {
    const cleanSetup = baseSetup.trim();
    if (bottomColor === 'white') {
      return cleanSetup ? `z2 ${cleanSetup}` : 'z2';
    }
    return cleanSetup;
  };

  return (
    <CubeSettingsContext.Provider
      value={{
        bottomColor,
        setBottomColor,
        getSetupWithBottomColor,
      }}
    >
      {children}
    </CubeSettingsContext.Provider>
  );
};

export const useCubeSettings = (): CubeSettingsContextType => {
  const context = useContext(CubeSettingsContext);
  if (!context) {
    throw new Error('useCubeSettings must be used within a CubeSettingsProvider');
  }
  return context;
};
