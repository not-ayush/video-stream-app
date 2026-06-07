'use client';

import Link from "next/link";
import SignIn from "./sign-in";
import { onAuthStateChangedHelper } from "../firebase/firebase";
import { useEffect, useState } from "react";
import { User } from "firebase/auth";
import Upload from "./upload";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChangedHelper((user) => {
      setUser(user);
    });

    return () => unsubscribe();
  });

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-gradient-to-r from-background-secondary via-background-secondary to-background-elevated backdrop-blur-sm border-b border-border-subtle/50 z-50">
      <div className="h-full px-6 flex items-center justify-between max-w-7xl mx-auto">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-gradient-to-br from-teal to-emerald-400 rounded-xl flex items-center justify-center shadow-lg shadow-teal/20 group-hover:shadow-teal/40 transition-all duration-300 group-hover:scale-105">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent hidden sm:block">
            VideoStream
          </span>
        </Link>

        {/* Right: Upload + Profile */}
        <div className="flex items-center gap-4">
          {user && <Upload />}
          <SignIn user={user} />
        </div>
      </div>
    </nav>
  );
}