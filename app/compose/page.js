"use client";
import { Suspense } from "react";
import ComposeForm from "../../components/mail/ComposeForm";

export default function ComposePage() {
  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-900 mb-4">Compose</h1>
      <Suspense fallback={<div>Loading...</div>}><ComposeForm /></Suspense>
    </div>
  );
}
