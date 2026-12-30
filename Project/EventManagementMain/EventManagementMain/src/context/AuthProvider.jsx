
import { useState } from "react";
import AuthContext from "./AuthContext";

function AuthProvider({ children }) {

    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const login = (response) => {
        localStorage.setItem("token", response.token);

        const userData = {
            id: response.id,
            name: response.name,
            email: response.email,
            active: response.active
        };

        localStorage.setItem("user", JSON.stringify(userData));
        setUser(userData);
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{ user, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;