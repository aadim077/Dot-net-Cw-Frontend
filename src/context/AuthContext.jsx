import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

function getRoleFromClaims(claims) {
  if (!claims) return null;
  const roleClaim =
    claims['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
    claims.role ||
    claims.roles;
  if (Array.isArray(roleClaim)) return roleClaim[0];
  return roleClaim || null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const claims = parseJwt(token);
      if (claims) {
        const exp = claims.exp * 1000;
        if (Date.now() < exp) {
          setUser({
            token,
            email: claims.email || claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || '',
            name: claims.name || claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || '',
            role: getRoleFromClaims(claims),
            id: claims.sub || claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || '',
          });
        } else {
          localStorage.clear();
        }
      }
    }
    setLoading(false);
  }, []);

  const login = (token, refreshToken) => {
    localStorage.setItem('token', token);
    localStorage.setItem('refreshToken', refreshToken);
    const claims = parseJwt(token);
    const userData = {
      token,
      email: claims?.email || claims?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || '',
      name: claims?.name || claims?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || '',
      role: getRoleFromClaims(claims),
      id: claims?.sub || claims?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || '',
    };
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
