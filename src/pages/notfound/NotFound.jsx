"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col w-full items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="text-center max-w-lg">
        {/* SVG Illustration */}
        <div className="mb-8 flex justify-center">
          <svg
            width="200"
            height="200"
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-64 h-64">
            <path
              d="M100 180C144.183 180 180 144.183 180 100C180 55.8172 144.183 20 100 20C55.8172 20 20 55.8172 20 100C20 144.183 55.8172 180 100 180Z"
              fill="#F3F4F6"
            />
            <path
              d="M140 60H60C53.3726 60 48 65.3726 48 72V128C48 134.627 53.3726 140 60 140H140C146.627 140 152 134.627 152 128V72C152 65.3726 146.627 60 140 60Z"
              fill="#E5E7EB"
            />
            <path
              d="M100 120C111.046 120 120 111.046 120 100C120 88.9543 111.046 80 100 80C88.9543 80 80 88.9543 80 100C80 111.046 88.9543 120 100 120Z"
              fill="#D1D5DB"
            />
            <path d="M85 95L75 105M75 95L85 105" stroke="#9CA3AF" strokeWidth="4" strokeLinecap="round" />
            <path d="M125 95L115 105M115 95L125 105" stroke="#9CA3AF" strokeWidth="4" strokeLinecap="round" />
            <path
              d="M90 120C90 120 93 130 100 130C107 130 110 120 110 120"
              stroke="#9CA3AF"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <h1 className="text-4xl font-bold text-gray-800 mb-2">Page Not Found</h1>
        <p className="text-gray-600 mb-8">Oops! The page you are looking for doesn't exist or has been moved.</p>

        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <Button onClick={() => navigate("/login")} className="flex items-center gap-2">
            <Home size={16} />
            Back to Store
          </Button>
        </div>

        <div className="mt-12">
          <p className="text-sm text-gray-500">VB Management System</p>
        </div>
      </div>
    </div>
  );
}