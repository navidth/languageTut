import Link from "next/link";
import BrandMark from "@/components/ui/BrandMark";
import { footerGroups } from "@/constants/landing";

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-brand-primary px-4 pb-20 text-white [--ring:var(--landing-highlight)] sm:px-6 md:pb-0">
      <div className="mx-auto max-w-6xl py-14 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_1.85fr]">
          <div>
            <BrandMark variant="wordmark" inverse />
            <p className="mt-5 max-w-sm text-sm leading-7 text-landing-inverse-muted">
              پلتفرم هوشمند آموزش زبان برای تعیین سطح، یادگیری شخصی‌سازی‌شده و مدیریت بهتر تجربه آموزش.
            </p>
          </div>

          <nav aria-label="لینک‌های پایین صفحه" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {footerGroups.map(({ title, links }) => (
              <div key={title}>
                <h2 className="text-sm font-black text-white">{title}</h2>
                <ul className="mt-5 space-y-3">
                  {links.map(({ label, href }) => (
                    <li key={label}>
                      <Link href={href} className="text-sm text-landing-inverse-muted hover:text-landing-highlight">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-landing-inverse-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ExamificatioN. تمامی حقوق محفوظ است.</p>
          <p>طراحی‌شده برای یک تجربه یادگیری روشن‌تر</p>
        </div>
      </div>
    </footer>
  );
}
