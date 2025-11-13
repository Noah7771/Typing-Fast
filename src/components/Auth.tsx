import React, { useState } from "react";
import { auth, googleProvider } from "../Config/Firebase";
import { createUserWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth';

function Auth() {
    const [username, setUsername] = useState<string>("");
    const [password, setPassword] = useState<string>("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, type } = e.target;
        if (type === "text") {
            setUsername(value);
        } else if (type === "password") {
            setPassword(value);
        }
        console.log(username, password);
    };

    const signInWithEmailAndPassword = async () => {
        try {
            await createUserWithEmailAndPassword(auth, username, password);
            console.log("User signed in successfully");
        } catch (error) {
            console.error("Error signing in:", error);
        }
    };
    const signInWithGoogle = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
            console.log("User signed in successfully with Google");
        } catch (error) {
            console.error("Error signing in with Googles:", error);
        }
    };

    const LogOut = async () => {
        try {
            await signOut(auth);
            console.log("User signed out successfully");
        } catch (error) {
            console.error("Error signing out:", error);
        }
    }


    return (
        <>
            <label>
                Username
                <input type="text" value={username} onChange={handleChange} />
            </label>
            <br />
            <label>
                Password
                <input type="password" value={password} onChange={handleChange} />
            </label>
            <br />
            <button onClick={signInWithEmailAndPassword}>Sign In</button>
            <br />
            <button onClick={signInWithGoogle}>Sign In With Google</button>
            <br />
            <button onClick={LogOut}>Sign Out</button>
            <br />
            <button onClick={() => console.log(auth.currentUser?.email, auth.currentUser?.uid)}>check email</button>
            <br />
            <br />
            <br />
        </>
    );
}

export default Auth;