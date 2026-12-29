import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main className="shell lost">
      <div className="lost-stage" data-dots-stage>
        <h1 data-dots-word>404.</h1>
      </div>
      <p>There’s nothing on this page.</p>
      <Link className="btn btn-primary btn-large" href="/">
        <ArrowLeft size={18} /> Back home
      </Link>
    </main>
  );
}
