import { CompassIcon } from "lucide-react";
import Link from "@/components/i18n/link";
import { getT } from "@/lib/i18n/server";

export default async function NotFound() {
  const t = await getT();

  return (
    <section className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-primary-50 text-primary-700">
        <CompassIcon className="size-8" />
      </div>
      <h1 className="text-3xl font-bold tracking-tight text-ink">{t("notFound.title")}</h1>
      <p className="mt-2 max-w-md text-ink-soft">{t("notFound.text")}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          {t("notFound.home")}
        </Link>
      </div>
    </section>
  );
}