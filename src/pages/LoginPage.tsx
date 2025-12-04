import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MobileShell from '../components/MobileShell';
import { loginWithKarta } from '../api/auth';
import { setToken, setUser } from '../lib/auth';

export default function LoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const response = await loginWithKarta();
      setToken(response.token);
      setUser(response.user);
      navigate('/places');
    } catch (error) {
      console.error('Login failed:', error);
      alert('Błąd logowania. Spróbuj ponownie.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MobileShell>
      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <h1 className="font-heading text-dark text-3xl mb-4 text-center">
          Karta Mieszkańca
        </h1>
        <p className="font-body text-black text-base mb-8 text-center text-gray-700">
          Zaloguj się, aby korzystać z aplikacji
        </p>
        
        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-primary text-white py-4 px-6 rounded-full font-body text-base font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Logowanie...' : 'Zaloguj się Kartą Mieszkańca'}
        </button>
      </div>
    </MobileShell>
  );
}

