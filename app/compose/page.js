"use client";
import { Suspense } from "react";
import ComposeForm from "../../components/mail/ComposeForm";

export default function ComposePage() {
  return <Suspense fallback={<div className="p-8 text-[#5f6368] text-sm">Loading...</div>}><ComposeForm /></Suspense>;
}
