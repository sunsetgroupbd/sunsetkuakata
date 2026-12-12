"use client";

import React, { useState } from "react";
import { Package, PackageTier } from "@/lib/types";
import { seedPackages } from "@/data/packages";
import { useLanguage, formatLakhBDT } from "@/lib/i18n";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Calculator, ArrowRight } from "lucide-react";

interface CalculatorTeaserProps {
  packages: Package[];
}

const PREVIEW_PROJECT = "sun-care";
const TIERS: { tier: PackageTier; en: string; bn: string }[] = [
  { tier: "BRONZE", en: "Bronze", bn: "ব্রোঞ্জ" },
  { tier: "SILVER", en: "Silver", bn: "সিলভার" },
  { tier: "GOLD", en: "Gold", bn: "গোল্ড" },
  { tier: "PLATINUM", en: "Platinum", bn: "প্লাটিনাম" },
];

export function CalculatorTeaser({ packages }: CalculatorTeaserProps) {
  const { locale, formatNumber } = useLanguage();
  const livePackages = packages.filter((pkg) => pkg.projectSlug === PREVIEW_PROJECT);
  const previewPackages = livePackages.length > 0
    ? livePackages
    : seedPackages.filter((pkg) => pkg.projectSlug === PREVIEW_PROJECT);
  const options = TIERS.flatMap(({ tier, en, bn }) => {
    const pkg = previewPackages.find((item) => item.tier === tier);
    return pkg ? [{ pkg, label: locale === "bn" ? bn : en }] : [];
  });
  const [selectedTier, setSelectedTier] = useState<PackageTier>("BRONZE");

  const currentPkg = (options.find(({ pkg }) => pkg.tier === selectedTier) ?? options[0])?.pkg;
  const calculatorHref = currentPkg
    ? `/profit-calculator?package=${encodeURIComponent(currentPkg.slug)}`
    : "/profit-calculator";

  return (
    <section className="bg-white py-16 sm:py-24 border-b border-ink/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border border-ink/10 bg-ash p-6 sm:p-12 lg:p-16 rounded-2xl shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: Explanatory Copy (6 cols) */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-paper border border-ink/10 rounded-full text-xs font-medium text-green-900 shadow-xs">
                <Calculator className="w-3.5 h-3.5" />
                <span>{locale === "bn" ? "মুনাফা ও বিনিয়োগ ক্যালকুলেটর" : "Profit and Investment Calculator"}</span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl text-ink leading-tight font-semibold">
                {locale === "bn"
                  ? "প্যাকেজ ভিত্তিক মূল্য ও বুকিং হিসাব জানুন"
                  : "Calculate Package Breakdown and Accommodation Days"}
              </h2>

              <p className="text-sm sm:text-base text-grey-700 leading-relaxed">
                {locale === "bn"
                  ? "প্রতিটি প্যাকেজের নির্ধারিত মূল্য, বুকিং মানি এবং আবাসন সুবিধা স্বচ্ছভাবে দেখুন। কোনো অনুমানমূলক প্রতিশ্রুতি নয়—বাস্তব ব্যবসায়িক ও আইনি কাঠামো।"
                  : "Explore transparent pricing, booking requirements, space allocations, and accommodation days across ownership tiers."}
              </p>

              <div className="pt-2">
                <Button href={calculatorHref} variant="secondary" className="rounded-xl">
                  {locale === "bn" ? "পূর্ণাঙ্গ ক্যালকুলেটর খুলুন" : "Open Full Calculator"}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>

            {/* Right: Interactive Package Selector & Snapshot (6 cols) */}
            <div className="lg:col-span-6">
              <Card variant="white" className="space-y-6 rounded-2xl shadow-sm p-6 sm:p-8">
                <div>
                  <p className="block text-xs uppercase tracking-wider text-grey-700 font-medium mb-3">
                    {locale === "bn" ? "মালিকানা প্যাকেজ নির্বাচন করুন — সান কেয়ার হসপিটাল" : "Select Ownership Package — Sun Care Hospital"}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {options.map(({ pkg, label }) => (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedTier(pkg.tier)}
                        aria-pressed={currentPkg?.id === pkg.id}
                        className={`px-3 py-2.5 text-xs font-semibold border text-center transition-all cursor-pointer rounded-xl ${
                          currentPkg?.id === pkg.id
                            ? "bg-green-900 text-white border-green-900 shadow-sm"
                            : "bg-paper text-ink border-ink/15 hover:border-green-900/50"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {currentPkg && (
                  <div className="space-y-4 pt-4 border-t border-ink/10">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-grey-700">
                        {locale === "bn" ? "মোট মূল্য:" : "Total Price:"}
                      </span>
                      <div className="text-right">
                        <span className="font-serif text-2xl text-ink font-bold tabular-nums">
                          {formatLakhBDT(currentPkg.price, locale)}
                        </span>
                        <span className="text-[10px] text-grey-700 block">
                          (৳ {currentPkg.price.toLocaleString("en-IN")})
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-grey-700">
                        {locale === "bn" ? "বুকিং মানি:" : "Booking Money:"}
                      </span>
                      <div className="text-right">
                        <span className="font-serif text-lg text-green-900 font-semibold tabular-nums">
                          {formatLakhBDT(currentPkg.bookingMoney, locale)}
                        </span>
                        <span className="text-[10px] text-grey-700 block">
                          (৳ {currentPkg.bookingMoney.toLocaleString("en-IN")})
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-grey-700">
                        {locale === "bn" ? "আবাসন সুবিধা:" : "Accommodation days:"}
                      </span>
                      <span className="text-xs font-semibold text-ink tabular-nums">
                        {currentPkg.stayDaysDfi
                          ? `${locale === "bn" ? "কুয়াকাটা" : "Kuakata"} ${formatNumber(currentPkg.stayDays || 0)}d + DFI ${formatNumber(currentPkg.stayDaysDfi)}d`
                          : `${formatNumber(currentPkg.stayDays || 0)} ${locale === "bn" ? "দিন" : "days"}`}
                      </span>
                    </div>
                  </div>
                )}

                <div className="text-[11px] text-grey-700 pt-2 border-t border-ink/10 italic">
                  {locale === "bn"
                    ? "* দ্রষ্টব্য: নির্দিষ্ট মুনাফার হার প্রক্ষেপণ চুক্তির শর্ত সাপেক্ষে প্রযোজ্য।"
                    : "* Note: Defined profit rate projections are available upon direct request."}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
