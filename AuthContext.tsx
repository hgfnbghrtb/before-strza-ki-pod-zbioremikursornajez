import React, { createContext, useContext, useState } from 'react';

export type UserRole = 'standard' | 'b2b_pl' | 'b2b_eu';

export interface User {
  id: string;
  role: UserRole;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  companyData?: {
    companyName: string;
    nip: string;
    street: string;
    building: string;
    zipCode: string;
    city: string;
  };
  address?: {
    street: string;
    building: string;
    zipCode: string;
    city: string;
  };
}

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users for testing
export const MOCK_USERS: Record<string, User> = {
  standard: {
    id: '1',
    role: 'standard',
    email: 'jan@example.com',
    firstName: 'Jan',
    lastName: 'Kowalski',
    phone: '123456789',
    address: {
      street: 'Polna',
      building: '10/2',
      zipCode: '00-001',
      city: 'Warszawa'
    }
  },
  b2b_pl: {
    id: '2',
    role: 'b2b_pl',
    email: 'biuro@firma.pl',
    firstName: 'Anna',
    lastName: 'Nowak',
    phone: '987654321',
    companyData: {
      companyName: 'Super Firma Sp. z o.o.',
      nip: '1234567890',
      street: 'Przemysłowa',
      building: '100',
      zipCode: '30-000',
      city: 'Kraków'
    }
  },
  b2b_eu: {
    id: '3',
    role: 'b2b_eu',
    email: 'contact@company.de',
    firstName: 'Hans',
    lastName: 'Schmidt',
    phone: '+49123456789',
    companyData: {
      companyName: 'GmbH & Co. KG',
      nip: 'DE123456789',
      street: 'Hauptstrasse',
      building: '1',
      zipCode: '10115',
      city: 'Berlin'
    }
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
