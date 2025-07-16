'use client';

import * as React from 'react';

type DataSaverState = {
  isDataSaver: boolean;
  setIsDataSaver: (value: boolean) => void;
};

const DataSaverContext = React.createContext<DataSaverState | undefined>(undefined);

const getInitialState = (): boolean => {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    const item = window.localStorage.getItem('dataSaver');
    return item ? JSON.parse(item) : false;
  } catch (error) {
    console.warn('Error reading data saver state from localStorage', error);
    return false;
  }
};

export const DataSaverProvider = ({ children }: { children: React.ReactNode }) => {
  const [isDataSaver, setIsDataSaverInternal] = React.useState<boolean>(getInitialState);

  React.useEffect(() => {
    try {
      window.localStorage.setItem('dataSaver', JSON.stringify(isDataSaver));
    } catch (error) {
      console.warn('Error writing data saver state to localStorage', error);
    }
  }, [isDataSaver]);

  const setIsDataSaver = (value: boolean) => {
    setIsDataSaverInternal(value);
  };

  return React.createElement(
    DataSaverContext.Provider,
    { value: { isDataSaver, setIsDataSaver } },
    children
  );
};

export const useDataSaver = () => {
  const context = React.useContext(DataSaverContext);
  if (context === undefined) {
    throw new Error('useDataSaver must be used within a DataSaverProvider');
  }
  return context;
};
