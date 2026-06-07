'use client'

import { signInWithGoogle, signOut } from "../firebase/firebase";
import { User } from "firebase/auth";

interface SignInProps {
  user: User | null;
}

export default function SignIn({ user }: SignInProps) {
  return (
    <>
      {user ? (
        <div className="flex items-center gap-3">
          {/* User Avatar */}
          <div className="w-8 h-8 rounded-full bg-teal flex items-center justify-center text-white text-sm font-medium">
            {user.displayName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase() || 'U'}
          </div>
          <button
            onClick={signOut}
            className="px-4 py-2 text-sm font-medium text-text-secondary border border-border-subtle rounded hover:bg-background-elevated hover:text-text-primary transition-colors"
          >
            Sign Out
          </button>
        </div>
      ) : (
        <button
          onClick={signInWithGoogle}
          className="px-4 py-2 text-sm font-medium text-white bg-teal hover:bg-teal-hover rounded transition-colors focus:outline-none focus:ring-2 focus:ring-teal focus:ring-offset-2 focus:ring-offset-background-secondary"
        >
          Sign In
        </button>
      )}
    </>
  );
}
