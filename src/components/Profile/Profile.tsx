import React, { useState } from 'react';

// Define the available default avatars (use simple colors or emoji for demo)
const defaultAvatars = [
  '😀', '😎', '🤖', '👾', '🚀', '⭐', '🔥', '🔮',
];

interface ProfileSetupPopupProps {
  isOpen: boolean; // Controls visibility
  onSave: (name: string, avatar: string) => void; // Function to call when saving the profile
  onClose: () => void; // Function to close the modal
}

const ProfileSetupPopup: React.FC<ProfileSetupPopupProps> = ({ isOpen, onSave, onClose }) => {
  const [userName, setUserName] = useState<string>('');
  const [selectedAvatar, setSelectedAvatar] = useState<string>(defaultAvatars[0]);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) {
    return null;
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (userName.trim().length < 2) {
      setError("Please enter a name of at least 2 characters.");
      return;
    }

    onSave(userName.trim(), selectedAvatar);
    onClose(); // Close after successful save
  };

  return (
    // Outer Container: Modal Backdrop
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/90 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      {/* Inner Modal Card */}
      <div 
        className="bg-gray-800 rounded-2xl shadow-2xl p-8 max-w-lg w-full transform transition-all duration-300 scale-100 border-2 border-indigo-600 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white text-3xl font-light leading-none"
          aria-label="Close"
        >
          &times;
        </button>

        <h2 className="text-3xl font-extrabold text-white text-center mb-6 uppercase tracking-wider">
          Set Up Your Profile
        </h2>

        {error && (
          <div className="bg-red-900/40 text-red-300 p-3 rounded-lg mb-4 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          
          {/* 1. Name Input */}
          <div>
            <label htmlFor="userName" className="block text-sm font-medium text-gray-300 mb-2">
              Your Display Name
            </label>
            <input
              type="text"
              id="userName"
              className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition duration-200 text-lg"
              placeholder="e.g., TypeRacer"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              required
            />
          </div>

          {/* 2. Avatar Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Choose Default Avatar
            </label>
            <div className="flex flex-wrap gap-3 justify-center">
              {defaultAvatars.map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  onClick={() => setSelectedAvatar(avatar)}
                  className={`
                    w-16 h-16 rounded-full text-3xl transition duration-150 
                    flex items-center justify-center border-2 
                    ${selectedAvatar === avatar
                      ? 'bg-indigo-600 border-white ring-4 ring-indigo-400' // Active style
                      : 'bg-gray-700 border-transparent hover:bg-gray-600' // Inactive style
                    }
                  `}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Save Button */}
          <button
            type="submit"
            className="w-full px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-lg transition duration-200 text-lg"
          >
            Save Profile
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileSetupPopup;