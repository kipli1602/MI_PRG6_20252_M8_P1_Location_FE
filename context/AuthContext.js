import React, {Children, createContext, useState} from "react";
export const AuthContext = createContext();

export const AuthProvider = ({children}) => {
    const [userData] = useState({
        nim_mhs: "0325260831",
        nama: "Budi Santoso"
    });

    return(
        <AuthContext.Provider value={{userData}}>
            {children}
        </AuthContext.Provider>
    )
}