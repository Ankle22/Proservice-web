import { createContext, useContext } from 'react';

const LogoutContext = createContext(() => {});

export function LogoutProvider({ requestLogout, children }) {
  return (
    <LogoutContext.Provider value={requestLogout}>
      {children}
    </LogoutContext.Provider>
  );
}

export function useRequestLogout() {
  return useContext(LogoutContext);
}
