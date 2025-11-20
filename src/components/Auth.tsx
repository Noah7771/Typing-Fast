import React, { useEffect, useState } from 'react';
import { auth, googleProvider} from '../Config/Firebase';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';

// Helper component for the input fields
const AuthInput: React.FC<{ label: string; type: string; id: string, value: string, handleOnChangeInput: React.ChangeEventHandler<HTMLInputElement> }> = ({ label, type, id, value, handleOnChangeInput }) => (
  <div className="mb-4">
    <label htmlFor={id} className="block text-sm font-semibold text-gray-400 mb-2">
      {label}
    </label>
    <input
      type={type}
      id={id}
      value={value}
      className="w-full px-4 py-3 bg-gray-700 text-gray-100 border border-gray-600 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition duration-150 shadow-inner"
      placeholder={`Enter your ${label.toLowerCase()}`}
      onChange={handleOnChangeInput}
    />
  </div>
);

const Auth: React.FC = () => {
    const [isOpenPopup, setIsOpenPopup] = useState(false);

    const [userName, setUserName] = useState<string | undefined>(undefined);
    const [userEmail, setUserEmail] = useState<string | undefined>(undefined);
    const [photoURL, setPhotoURL] = useState<string | undefined>(undefined);

    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');

    const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined);

    const handleOnChangeEmail =(event: React.ChangeEvent<HTMLInputElement>) => {
        setEmail(event.target.value);
    }
    
    const handleOnChangePassword =(event: React.ChangeEvent<HTMLInputElement>) => {
        setPassword(event.target.value)
    }

    const handleSignInClick = () => {
        setIsOpenPopup(true);
    };

    const handleCloseModal = () => {
        setIsOpenPopup(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        // 1. **Crucial:** Prevents the browser from reloading the page
        e.preventDefault(); 
        
        // 2. Call your sign-in/up logic
        signInWithEmailAndPassword();
    };

    const signInWithEmailAndPassword = async () => {
        try {
            await createUserWithEmailAndPassword(auth, email, password);
            setIsOpenPopup(false);
            setEmail('');
            setPassword('');
            setErrorMessage(undefined);
            console.log("User signed in successfully");
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            setErrorMessage(message);
            console.error("Error signing in:", error);
        }
    };

    const signInWithGoogle = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
            console.log("User signed in successfully with Google");
             setIsOpenPopup(false);
            setEmail('');
            setPassword('');
            setErrorMessage(undefined);
      } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            setErrorMessage(message);
            console.error("Error signing in:", error);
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

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
            if (user) {
                setUserName('Kiddo'); 
                setUserEmail(user.email?.toString());
                setPhotoURL(user.photoURL?.toString());
            } else {
                setUserName(undefined);
                setUserEmail(undefined);
            }
        });

        return () => unsubscribe();
    }, [auth]);

    return (
        <div className="bg-gray-900 text-gray-400 p-10">
            {/* Profile Header (Existing Code) */}
            <div className="flex items-center justify-end space-x-4">
                {/* Action Buttons */}
                <div className="flex space-x-4">
                    { userName ? 
                    
                    <div className="flex items-center justify-between gap-1 px-4 py-2 text-sm font-semibold rounded-lg text-white bg-gray-800 cursor-pointer">
      
                        {/* Profile Photo */}
                        <img
                            className="w-8 h-8 m-2 rounded-full object-cover ring-2 ring-green-500"
                            src={photoURL}
                            alt={`${userName}'s profile`}
                        />
                        
                        {/* Username Text */}
                        <div className="font-sans text-sm font-semibold">
                            {userName}
                        </div>
                    </div> :
                      <button 
                        onClick={handleSignInClick}
                        className="px-4 py-2 text-sm font-semibold rounded-lg text-white bg-indigo-600 hover:bg-indigo-500 transition duration-150 cursor-pointer"
                    >
                        Sign in
                    </button>
                    }
                   

                    
                    <button 
                        className="px-4 py-2 text-sm font-semibold rounded-lg text-red-400 border-2 border-red-400 hover:bg-red-900/20 transition duration-150 cursor-pointer"
                        onClick={LogOut}
                    >
                        Log out
                    </button>
                </div>
            </div>

            {/* Sign In Modal */}
            {isOpenPopup && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4">
                    
                    {/* Inner Modal Card */}
                    <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 max-w-lg w-full transform transition-all duration-300 scale-100 border-2 border-indigo-600">
                        
                        <div className='flex justify-end'>
                             <button 
                                onClick={handleCloseModal}
                                className='text-gray-400 hover:text-white transition duration-150'
                             >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                             </button>
                        </div>

                        <h2 className="text-4xl font-extrabold text-white text-center mb-6 uppercase tracking-wider">
                            Sign in
                        </h2>

                        {/* 🛑 ERROR NOTIFICATION BANNER 🛑 */}
                        {errorMessage && (
                            <div 
                                className="bg-gray-700 p-4 mb-6 rounded-lg border border-red-500/50 text-red-400 font-semibold flex items-start space-x-3"
                                role="alert"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3.042l-6.928-12c-.77-1.333-2.694-1.333-3.464 0l-6.928 12c-.77 1.375.193 3.042 1.732 3.042z" />
                                </svg>
                                <span>{errorMessage}</span>
                            </div>
                        )}

                        {/* Email/Password Inputs */}
                        <form className="space-y-6" onSubmit={handleSubmit}>
                            <AuthInput label="Email" type="email" id="email" value={email} handleOnChangeInput={handleOnChangeEmail}/>
                            <AuthInput label="Password" type="password" id="password" value={password} handleOnChangeInput={handleOnChangePassword} />

                            {/* Email/Password Sign In Button */}
                            <button
                                type="submit"
                                className="w-full px-4 py-3 text-lg font-bold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 transition duration-150 shadow-lg shadow-indigo-500/30"
                            >
                                Sign in
                            </button>
                        </form>

                        {/* Separator */}
                        <div className="flex items-center my-6">
                            <div className="flex-grow border-t border-gray-700"></div>
                            <span className="flex-shrink mx-4 text-gray-500 text-sm font-semibold">OR</span>
                            <div className="flex-grow border-t border-gray-700"></div>
                        </div>

                        {/* Sign in with Google Button */}
                        <button
                            type="button"
                            className="w-full flex items-center justify-center px-4 py-3 text-lg font-bold rounded-lg text-white bg-red-600 hover:bg-red-700 transition duration-150 shadow-lg shadow-red-500/30"
                            onClick={signInWithGoogle}                        
                        >
                            {/* Google Icon (Simplified) */}
                            <svg className="w-5 h-5 mr-3" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.346c-1.396 3.012-3.376 5.487-6.072 7.188L35.61 41.696c-5.11-4.7-8.156-11.734-8.156-19.608 0-4.384 1.25-8.625 3.522-12.246l-7.7-5.91C14.8 11.83 12 17.5 12 24c0 10.318 6.792 19.167 16.353 22.181l7.468-5.74C30.687 38.077 24.382 35 24 35c-6.195 0-11.53-3.6-14.167-8.79l-7.468 5.74C5.167 38.646 14.833 46 24 46c9.167 0 17.135-4.57 22.043-11.55l-7.468-5.74C37.525 30.17 33.375 32.5 28.5 32.5c-4.875 0-9.28-2.125-12.333-5.792L11.167 29.5C14.04 34.78 20.375 38 28.5 38c3.083 0 5.917-.5 8.542-1.542L41.382 35.85C46.685 30.73 48 24.5 48 24c0-3.13-.574-6.16-1.638-8.948z" />
                                <path fill="#4CAF50" d="M12 24c0-2.31 1.05-4.47 2.87-6.05l7.7 5.91c-.48.78-.77 1.66-.77 2.59s.29 1.81.77 2.59l-7.7 5.91C13.05 28.47 12 26.31 12 24z"/>
                                <path fill="#1976D2" d="M12 24c0-2.31 1.05-4.47 2.87-6.05l7.7 5.91c-.48.78-.77 1.66-.77 2.59s.29 1.81.77 2.59l-7.7 5.91C13.05 28.47 12 26.31 12 24z" transform="matrix(1 0 0 -1 0 48)"/>
                                <path fill="#FBBC05" d="M24 20c2.25 0 4.1-1.12 5.18-2.92l7.7-5.91C34.02 9.08 30.08 8 24 8c-4.7 0-9.04 1.76-12.38 4.79l7.7 5.91C20.9 18.88 22.75 20 24 20z"/>
                            </svg>
                            Sign in with Google
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Auth;