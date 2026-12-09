import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { authApi } from "../api/auth.api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);

    console.log("render useContext --")
    useEffect(() => {
        const initializeAuth = async () => {
            const token = localStorage.getItem('accessToken');
            const saveRole = localStorage.getItem('userRole');

            if (token && saveRole) {
                try {
                    let profileData;
                    if (saveRole === 'buyer') {
                        profileData = await authApi.getBuyerProfile();
                    } else if (saveRole === 'vendor') {
                        profileData = await authApi.getVendorProfile();
                    }

                    setUser(profileData);
                    setRole(saveRole);
                } catch (error) {
                    console.log("Failed to fetch profile. Token might be expired.");
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('userRole');
                }
            }
            setLoading(false);
        }
        initializeAuth();
    }, []);


    const login = useCallback(async (x, userRole) => {
        let logInResponce;
        if (userRole === 'buyer') {
            logInResponce = await authApi.buyerLogin(x);
        } else {
            logInResponce = await authApi.vendorLogin(x);
        }

        const { accessToken } = logInResponce;
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('userRole', userRole);
        setRole(userRole);

        let profileData;
        if (userRole === 'buyer') {
            profileData = await authApi.getBuyerProfile();
        } else {
            profileData = await authApi.getVendorProfile();
        }
        setUser(profileData);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('userRole');
        setUser(null);
        setRole(null);
    }, []);

    
    const value = useMemo(() => {
       return {
        user,
        role,
        loading,
        login,
        logout
       }; 
    }, [user, role, loading, login, logout]);

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};