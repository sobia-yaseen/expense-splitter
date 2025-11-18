import React, { useState, useEffect } from 'react';
import Auth from './components/Auth';
import ExpenseManager from './components/ExpenseManager';
import SharedExpenseView from './components/SharedExpenseView';
import type { Category, Expense, Participant } from './types';

export interface SharedData {
  participants: Participant[];
  expenses: Expense[];
  currency: string;
  categories: Category[];
}

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sharedData, setSharedData] = useState<SharedData | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/shared/')) {
        setIsLoading(true);
        // Clear any logged in user state when viewing a shared link
        setCurrentUser(null); 
        const encodedData = hash.substring('#/shared/'.length);
        try {
          // Replace URL-safe characters back to original Base64
          let base64 = encodedData.replace(/-/g, '+').replace(/_/g, '/');
          // Add back the Base64 padding that was removed for URL-safety
          while (base64.length % 4) {
            base64 += '=';
          }
          const decodedJson = atob(base64);
          const data = JSON.parse(decodedJson);
          if (data.participants && data.expenses && data.currency && data.categories) {
            setSharedData(data);
          } else {
            // Invalid data structure, clear the hash
            window.location.hash = '';
          }
        } catch (e) {
          console.error("Failed to parse shared data", e);
          window.location.hash = ''; // Clear invalid hash
        } finally {
            setIsLoading(false);
        }
      } else {
        setSharedData(null);
        // Load user from localStorage only if not in shared view
        try {
          const storedUser = window.localStorage.getItem('splitly-currentUser');
          if (storedUser) {
            setCurrentUser(storedUser);
          } else {
            setCurrentUser(null);
          }
        } catch (error) {
          console.error("Could not read from localStorage", error);
        } finally {
            setIsLoading(false);
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange, false);
    // Initial check
    handleHashChange();

    return () => {
      window.removeEventListener('hashchange', handleHashChange, false);
    };
  }, []);

  const handleLogin = (email: string) => {
    try {
      window.localStorage.setItem('splitly-currentUser', email);
      setCurrentUser(email);
      // Clear any hash on login
      if(window.location.hash) {
          window.location.hash = '';
      }
    } catch (error) {
      console.error("Could not write to localStorage", error);
      alert("There was an issue logging you in. Please try again.");
    }
  };

  const handleLogout = () => {
    try {
      window.localStorage.removeItem('splitly-currentUser');
      setCurrentUser(null);
    } catch (error) {
      console.error("Could not remove from localStorage", error);
    }
  };
  
  if (isLoading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><p>Loading...</p></div>;
  }
  
  if (sharedData) {
    return <SharedExpenseView data={sharedData} />;
  }

  return (
    <>
      {currentUser ? (
        <ExpenseManager userEmail={currentUser} onLogout={handleLogout} />
      ) : (
        <Auth onLogin={handleLogin} />
      )}
    </>
  );
};

export default App;