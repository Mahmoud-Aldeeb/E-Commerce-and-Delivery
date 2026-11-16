import Link from "@/components/i18n/link";

export default function AdminNotFound() {
  return (
    <section className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <h1 className="text-2xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-2 max-w-md text-ink-soft">This admin page does not exist or has moved.</p>
      <Link href="/admin" className="btn btn-primary mt-6">
        Back to the dashboard
      </Link>
    </section>
  );
}