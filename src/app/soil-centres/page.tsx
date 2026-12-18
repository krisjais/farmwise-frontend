"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ExternalLink, FlaskConical, MapPin, Navigation, UploadCloud } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ActiveFarmBar } from "@/components/ActiveFarmBar";
import { SectionBanner } from "@/components/DashboardWidgets";
import { useFarmWise } from "@/components/FarmWiseProvider";

interface SoilCentre {
  id: string;
  institutionType: "kvk" | "government_lab";
  name: Record<"en-IN" | "hi-IN" | "mr-IN", string>;
  address: string;
  taluka: string;
  district: string;
  state: string;
  services: string[];
  officialPortalUrl: string;
  directionsUrl: string;
  distanceKm: number | null;
  distanceKind: "straight_line_km" | null;
  hoursNote: string;
  feeNote: string;
  verificationNote: string;
}

interface SoilCentresPayload {
  centres: SoilCentre[];
  hasSavedPin: boolean;
  officialShcPortal: string;
  locationBasis: string;
  samplingGuide: string[];
  fieldName?: string | null;
}

export default function SoilCentresPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="dash-card p-6 text-[14px] text-[#5C728A]">Loading soil testing centres…</div>}>
        <SoilCentresContent />
      </Suspense>
    </AppShell>
  );
}

function SoilCentresContent() {
  const searchParams = useSearchParams();
  const { user, locale, activeFieldId, selectedVillageCode } = useFarmWise();
  const [data, setData] = useState<SoilCentresPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestedField = searchParams.get("fieldId") || activeFieldId;

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    const url = user
      ? `/api/v1/soil-centres${requestedField ? `?fieldId=${encodeURIComponent(requestedField)}` : ""}`
      : `/api/v1/soil-centres/public?villageCode=${encodeURIComponent(selectedVillageCode)}&locale=${encodeURIComponent(locale)}`;

    fetch(url, { credentials: "include", signal: controller.signal })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error?.message ?? "Could not load soil testing centres.");
        if (!controller.signal.aborted) setData(d);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Could not load soil testing centres.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [user, requestedField, selectedVillageCode, locale]);

  return (
    <div className="space-y-6 pb-16 fw-enter">
      <SectionBanner
        eyebrow="Soil Testing & Soil Health Card"
        title="Find Soil Testing Centres"
        subtitle="Discover public Government Soil Testing Labs and KVK centres near your registered farm, then upload your report into FarmWise."
        art="farm"
      >
        <div className="flex flex-wrap gap-2 pt-1">
          <Link
            data-guidance-id="soil_upload_btn"
            href={requestedField ? `/soil-report?fieldId=${encodeURIComponent(requestedField)}` : "/soil-report"}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#007A6E] hover:bg-[#006157] px-4 text-[13px] font-semibold text-white"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Soil Report</span>
          </Link>
          <a
            data-guidance-id="soil_shc_portal_btn"
            href={data?.officialShcPortal ?? "https://soilhealth.dac.gov.in/"}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#DCE7E1] bg-white hover:bg-[#F4F8F6] px-4 text-[13px] font-semibold text-[#062756]"
          >
            <span>Official Soil Health Card Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </SectionBanner>

      <ActiveFarmBar />

      {!loading && data && !data.hasSavedPin && (
        <div className="dash-card border-[#C7EE94] bg-[#ECFAD9] p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[14px] font-medium text-[#062756]">
            Save your farm GPS pin to see straight-line distances to each testing centre.
          </p>
          <Link
            href="/farm?editLocation=1"
            className="inline-flex h-10 items-center rounded-lg bg-[#007A6E] px-4 text-[13px] font-semibold text-white"
          >
            Set Farm Location
          </Link>
        </div>
      )}

      {loading && <div className="dash-card p-5 text-[14px] text-[#5C728A]">Loading nearby soil laboratories…</div>}
      {error && <div role="alert" className="dash-card border-[#FECACA] bg-[#FEE2E2] p-4 text-[14px] text-[#9D2020]">{error}</div>}

      {data && (
        <>
          <section data-guidance-section="soil_centres" data-guidance-id="soil_centres_list" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[18px] font-bold text-[#062756]">
                Public Soil Laboratories &amp; KVK Centres ({data.centres.length})
              </h2>
              <span className="text-[12px] text-[#5C728A]">Distance basis: {data.locationBasis}</span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {data.centres.map((c) => (
                <article key={c.id} className="dash-card p-5 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2EF] text-[#007A6E] text-[11px] font-bold uppercase tracking-wide">
                        {c.institutionType === "kvk" ? "ICAR KVK" : "Govt Soil Lab"}
                      </span>
                      {c.distanceKm !== null && (
                        <span className="font-mono text-[12px] font-semibold text-[#062756] bg-[#F4F8F6] px-2.5 py-0.5 rounded-full border border-[#DCE7E1]">
                          {c.distanceKm} km straight-line
                        </span>
                      )}
                    </div>
                    <h3 className="text-[17px] font-bold text-[#062756] leading-snug">
                      {c.name[locale] ?? c.name["en-IN"]}
                    </h3>
                    <p className="text-[13px] text-[#334E68] flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-[#007A6E] shrink-0 mt-0.5" />
                      <span>{c.address}</span>
                    </p>
                    <ul className="space-y-1 text-[12px] text-[#334E68] list-disc pl-4">
                      {c.services.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                    <div className="rounded-xl bg-[#F4F8F6] border border-[#DCE7E1] p-3 text-[12px] text-[#5C728A] space-y-1">
                      <p><strong className="text-[#062756]">Hours:</strong> {c.hoursNote}</p>
                      <p><strong className="text-[#062756]">Fees:</strong> {c.feeNote}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <a
                      href={c.directionsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#007A6E] hover:bg-[#006157] px-4 text-[13px] font-semibold text-white"
                    >
                      <Navigation className="w-4 h-4" />
                      <span>Directions</span>
                    </a>
                    <a
                      href={c.officialPortalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#DCE7E1] bg-white hover:bg-[#F4F8F6] px-3.5 text-[13px] font-semibold text-[#062756]"
                    >
                      <span>Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section data-guidance-id="soil_sampling_steps" className="dash-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-[#007A6E]" />
              <h2 className="text-[17px] font-bold text-[#062756]">How to Collect &amp; Upload Your Soil Sample</h2>
            </div>
            <ol className="space-y-2 text-[14px] text-[#334E68] list-decimal pl-5">
              {data.samplingGuide.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </section>
        </>
      )}
    </div>
  );
}
