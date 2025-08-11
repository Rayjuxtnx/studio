import * as React from "react"

const MOBILE_BREAKPOINT = 768

type DisplayMode = 'auto' | 'mobile' | 'desktop';

// Custom hook to read and write to localStorage
function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = React.useState<T>(() => {
    if (typeof window === "undefined") {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.log(error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.log(error);
    }
  };

  return [storedValue, setValue] as const;
}


export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(false)
  const [displayMode] = useLocalStorage<DisplayMode>('displayMode', 'auto');


  React.useEffect(() => {
    const checkDevice = () => {
      if (displayMode === 'mobile') {
        setIsMobile(true);
      } else if (displayMode === 'desktop') {
        setIsMobile(false);
      } else {
        setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
      }
    }

    checkDevice()
    window.addEventListener("resize", checkDevice)

    return () => {
      window.removeEventListener("resize", checkDevice)
    }
  }, [displayMode])

  return isMobile
}

export function useDisplayMode() {
    return useLocalStorage<DisplayMode>('displayMode', 'auto');
}
