import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";
import Link from "@/components/i18n/link";
import Logo from "@/components/layout/logo";
import { footerData, siteConfig, storeInfo } from "@/config/site";
import { getI18n } from "@/lib/i18n/server";

const footerLink = "text-sm text-ink-soft transition-colors hover:text-ink";

// The structure of the footer: ids and addresses. The words come from the dictionary
const SECTIONS = [
  {
    id: "shop",
    links: [
      { id: "allProducts", href: "/products" },
      { id: "flashDeals", href: "/deals" },
    ],
  },
  {
    id: "account",
    links: [
      { id: "myAccount", href: "/account" },
      { id: "myOrders", href: "/orders" },
      { id: "favorites", href: "/favorites" },
      { id: "addresses", href: "/addresses" },
    ],
  },
  {
    id: "help",
    links: [
      { id: "faq", href: "/faq" },
      { id: "contact", href: "/contact" },
    ],
  },
] as const;

const BOTTOM_LINKS = [
  { id: "privacy", href: "/privacy" },
  { id: "terms", href: "/terms" },
] as const;

export default async function Footer() {
  const { t } = await getI18n();

  // An account without an address yet is not shown
  const socials = footerData.brand.socials.filter((social) => social.link);

  // `ltr`: a phone number or an e-mail address is read left to right, also inside an Arabic page
  const contact = [
    { id: "address", icon: MapPinIcon, text: t("store.address"), href: undefined, ltr: false },
    { id: "phone", icon: PhoneIcon, text: storeInfo.phone, href: storeInfo.phoneHref, ltr: true },
    { id: "email", icon: MailIcon, text: storeInfo.email, href: `mailto:${storeInfo.email}`, ltr: true },
    {
      id: "hours",
      icon: ClockIcon,
      text: t("footer.replies", { hours: t("store.replyHours") }),
      href: undefined,
      ltr: false,
    },
  ];

  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="container-page py-12">
        {/* The contact column is a little wider: the e-mail address did not fit in an equal column and broke in the middle */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1fr_1fr_1.4fr]">
          {/* Brand */}
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-ink-soft">{t("footer.brandDescription")}</p>
            {socials.length > 0 && (
              <div className="mt-4 flex gap-2">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex size-9 items-center justify-center rounded-control bg-canvas text-ink-soft transition-colors hover:bg-primary-50 hover:text-primary-700"
                  >
                    <social.icon className="size-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Link sections */}
          {SECTIONS.map((section) => (
            <div key={section.id}>
              {/* An h2, not an h3: the page has an h1 and no h2 before the footer, and a skipped level breaks the heading order */}
              <h2 className="mb-4 text-sm font-semibold text-ink">{t(`footer.section.${section.id}`)}</h2>
              <ul className="space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.id}>
                    <Link href={link.href} className={footerLink}>
                      {t(`footer.link.${link.id}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div>
            <h2 className="mb-4 text-sm font-semibold text-ink">{t("footer.contactTitle")}</h2>
            <ul className="space-y-3">
              {contact.map((item) => (
                <li key={item.id} className="flex gap-3 text-sm text-ink-soft">
                  <item.icon className="mt-0.5 size-4 shrink-0 text-ink-muted" />
                  {item.href ? (
                    <a
                      href={item.href}
                      dir={item.ltr ? "ltr" : undefined}
                      className="break-all transition-colors hover:text-ink"
                    >
                      {item.text}
                    </a>
                  ) : (
                    item.text
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 sm:flex-row">
          <p className="text-xs text-ink-muted">{t("footer.copyright", { name: siteConfig.name })}</p>
          <div className="flex gap-4">
            {BOTTOM_LINKS.map((link) => (
              <Link key={link.id} href={link.href} className="text-xs text-ink-muted hover:text-ink">
                {t(`footer.link.${link.id}`)}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}