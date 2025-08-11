
import * as React from "react"

const MOBILE_BREAKPOINT = 768

type DisplayMode = 'auto' | 'mobile' | 'desktop';

// Context to provide display mode and its setter
const DisplayModeContext = React.createContext<{
  displayMode: DisplayMode;
  setDisplayMode: React.Dispatch<React.SetStateAction<DisplayMode>>;
} | undefined>(undefined);

// Provider component
export function DisplayModeProvider({ children }: { children: React.ReactNode }) {
  const [displayMode, setDisplayMode] = React.useState<DisplayMode>('auto');

  // Load from localStorage on mount
  React.useEffect(() => {
    try {
      const savedMode = window.localStorage.getItem('displayMode') as DisplayMode;
      if (savedMode && ['auto', 'mobile', 'desktop'].includes(savedMode)) {
        setDisplayMode(savedMode);
      }
    } catch (error) {
      console.log(error);
    }
  }, []);

  // Save to localStorage whenever it changes
  React.useEffect(() => {
    try {
      window.localStorage.setItem('displayMode', displayMode);
    } catch (error) {
      console.log(error);
    }
  }, [displayMode]);

  return (
    <DisplayModeContext.Provider value={{ displayMode, setDisplayMode }}>
      {children}
    </DisplayModeContext.Provider>
  );
}

// Hook to use the display mode context
export function useDisplayMode() {
  const context = React.useContext(DisplayModeContext);
  if (context === undefined) {
    throw new Error('useDisplayMode must be used within a DisplayModeProvider');
  }
  return [context.displayMode, context.setDisplayMode] as const;
}

export function useIsMobile() {
  const context = React.useContext(DisplayModeContext);
  if (context === undefined) {
    throw new Error('useIsMobile must be used within a DisplayModeProvider');
  }
  const { displayMode } = context;
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkDevice = () => {
      if (displayMode === 'mobile') {
        setIsMobile(true);
      } else if (displayMode === 'desktop') {
        setIsMobile(false);
      } else {
        setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
      }
    };

    checkDevice();
    window.addEventListener("resize", checkDevice);

    return () => {
      window.removeEventListener("resize", checkDevice);
    };
  }, [displayMode]);

  return isMobile;
}
