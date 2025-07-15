import { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Vently :: Host Dashboard",
  description: "Redirects to the host organization settings dashboard.",
};

export default function HostPage() {
  redirect('/host/settings');
}