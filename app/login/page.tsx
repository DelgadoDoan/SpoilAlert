// app/login/page.tsx
"use client";

import { useActionState } from 'react';
import Link from 'next/link';
import { TextField } from "@/components/TextField";
import { Button } from "@/components/Button";
import { signin } from "@/actions/auth"; // Implements the stateless JWT server action

export default function LoginPage() {
  // Bind the signin server action to React state
  const [state, formAction, isPending] = useActionState(signin, null);

  return (
    <main className="min-h-screen w-full bg-brand-bg flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-[360px] flex flex-col items-center gap-8">

        {/* Login Header */}
        <div className="text-center">
          <h1 className="font-pixel text-3xl font-bold text-brand-text mb-1">
            Welcome Back
          </h1>
          <p className="font-pixel text-sm text-gray-600">
            Log in to manage your food inventory
          </p>
        </div>
        
        {/* Pixel Art Graphics Container */}
        <div className="w-48 h-48 flex items-center justify-center select-none mb-2">
          <img 
            src="/assets/login-page-icon.png" 
            alt="Household Items Illustration" 
            className="w-full h-full object-contain pixelated"
            style={{ imageRendering: "pixelated" }} 
          />
        </div>

        {/* Login Form */}
        <form action={formAction} className="w-full flex flex-col gap-4">
          
          {/* Display Server Action Errors */}
          {state?.error && (
            <div className="text-red-500 font-pixel text-xs bg-red-100 p-3 rounded-lg border border-red-300">
              {state.error}
            </div>
          )}

          {/* Form Inputs Container */}
          <div className="w-full flex flex-col gap-4">
            <TextField name="username" placeholder="Household Username"/>
            <TextField name="password" placeholder="Password" type="password"/>
          </div>

          {/* Action Buttons */}
          <div className="w-full mt-4 flex flex-col gap-3">
            <Button type="submit" disabled={isPending}>
              {isPending ? "Logging in..." : "Login"}
            </Button>
            
            {/* Secondary Signup Button/Link */}
            <Link 
              href="/signup" 
              className="w-full text-center bg-transparent border-2 border-brand-button text-brand-button hover:bg-brand-button/10 font-pixel text-xl py-4 px-6 rounded-[24px] transition-colors duration-200"
            >
              Sign Up
            </Link>
          </div>

        </form>

      </div>
    </main>
  );
}