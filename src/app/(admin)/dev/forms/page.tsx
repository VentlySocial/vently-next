import { FormExample } from './_components/form-example'
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vently :: Forms Test",
  description: "Test and preview form components for Vently.",
};

export default function FormsPage() {
  return (
    <div className="min-h-screen bg-black py-8">
      <FormExample />
    </div>
  )
} 