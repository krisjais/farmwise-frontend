"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { ActiveFarmBar } from "@/components/ActiveFarmBar";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { formatINR } from "@/domain";

type Sale = { id: string; title: string; category: string; pricePaise: number; condition: string; villageName: string; distanceKm: number | null; negotiable: boolean; photoUrl: string; transportModes: string[]; description: string };
type MySale = { id: string; title: string; category: string; villageName?: string; villageCode: string; saleStatus: string; termsVersion: number; sale?: { pricePaise?: number; condition?: string } };

const VILLAGES = [
  { code: "548101", label: "Phulambri (Chhatrapati Sambhajinagar)" },
  { code: "549458", label: "Bidkin (Paithan)" },
  { code: "548201", label: "Pimpri Raja (Aurangabad)" },
  { code: "548401", label: "Lasur Station (Gangapur)" },
  { code: "548501", label: "Karmad (Aurangabad)" },
];

export default function MarketplacePage() {
  return (
    <Suspense fallback={<AppShell><div className="dash-card p-6 text-[14px] text-[#5C728A]">Loading marketplace…</div></AppShell>}>
      <MarketplaceContent />
    </Suspense>
  );
}

function MarketplaceContent() {
  const searchParams = useSearchParams();
  const { user, activeFieldId, selectedVillageCode } = useFarmWise();
  const [tab, setTab] = useState<"buy" | "sell">(searchParams.get("tab") === "sell" ? "sell" : "buy");
  useEffect(() => {
    const reqTab = searchParams.get("tab");
    if (reqTab === "sell" || reqTab === "buy") setTab(reqTab);
  }, [searchParams]);
  const [listings, setListings] = useState<Sale[]>([]);
  const [myListings, setMyListings] = useState<MySale[]>([]);
  const [refreshSeq, setRefreshSeq] = useState(0);
  const [error, setError] = useState("");
  useEffect(() => { if (!user || !activeFieldId) return; const controller = new AbortController();
    fetch(`/api/v1/sales?fieldId=${encodeURIComponent(activeFieldId)}&radiusKm=10`, { credentials: "include", signal: controller.signal })
      .then(async (response) => { const body = await response.json(); if (!response.ok) throw new Error(body.error?.message ?? "Could not load listings."); setListings(body.listings); })
      .catch((cause) => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Could not load listings."); });
    return () => controller.abort();
  }, [user, activeFieldId, refreshSeq]);
  useEffect(() => { if (!user) return; const controller = new AbortController();
    fetch("/api/v1/sales/mine", { credentials: "include", signal: controller.signal })
      .then(async (response) => { const body = await response.json(); if (response.ok && Array.isArray(body.listings)) setMyListings(body.listings); })
      .catch(() => {});
    return () => controller.abort();
  }, [user, refreshSeq]);
  return <AppShell><main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
    <ActiveFarmBar />
    <nav aria-label="Marketplace" className="dash-card flex gap-2 p-3"><Link href="/rentals" className="min-h-11 flex-1 rounded-lg border px-4 py-2.5 text-center">Rent</Link><button aria-pressed={tab === "buy"} onClick={() => setTab("buy")} className={`min-h-11 flex-1 rounded-lg px-4 font-semibold ${tab === "buy" ? "bg-[#11654F] text-white" : "border"}`}>Buy</button><button aria-pressed={tab === "sell"} onClick={() => setTab("sell")} className={`min-h-11 flex-1 rounded-lg px-4 font-semibold ${tab === "sell" ? "bg-[#11654F] text-white" : "border"}`}>Sell ({myListings.length})</button></nav>
    <h1 className="text-2xl font-bold text-[#062756]">{tab === "buy" ? "Pre-owned equipment near your farm" : "Sell equipment"}</h1>
    {tab === "buy" ? <><p className="text-[#5C728A]">Nearby listings · 10 km · distances are from the selected farmland pin.</p>{error && <p role="alert">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{listings.map((item) => <article key={item.id} className="dash-card overflow-hidden rounded-xl">
        <img src={item.photoUrl} alt="" className="h-48 w-full object-cover"/><div className="space-y-2 p-4"><h2 className="font-bold">{item.title}</h2><p className="text-xl font-bold text-[#11654F]">{formatINR(item.pricePaise)}</p><p className="text-sm text-[#5C728A]">Used · {item.condition.replaceAll("_", " ")} · {item.villageName}</p><p className="text-sm">{item.distanceKm === null ? "Distance unavailable" : `${item.distanceKm} km straight-line`}</p><p className="text-sm">{item.negotiable ? "Negotiable" : "Fixed price"} · {item.transportModes.join(", ")}</p><p className="text-sm">{item.description}</p><button className="min-h-11 rounded-lg bg-[#11654F] px-4 font-semibold text-white" onClick={async()=>{await fetch(`/api/v1/sales/${item.id}/offers`,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({amountPaise:item.pricePaise})});}}>Make an offer</button></div></article>)}</div>
    </> : <div className="space-y-6">
      <SaleForm defaultVillageCode={selectedVillageCode || "548101"} onPublished={()=>{setRefreshSeq((n)=>n+1);setError("");}}/>
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#062756]">My Sale Listings ({myListings.length})</h2>
        {myListings.length === 0 ? <p className="text-sm text-[#5C728A]">No equipment posted for sale yet.</p> : (
          <div className="grid gap-3 sm:grid-cols-2">
            {myListings.map((item) => (
              <div key={item.id} className="dash-card flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-bold text-[#062756]">{item.title}</p>
                  <p className="text-xs text-[#5C728A]">{item.villageName ?? item.villageCode} · {item.category} · {item.saleStatus}</p>
                  {item.sale?.pricePaise != null && <p className="text-sm font-bold text-[#11654F]">{formatINR(item.sale.pricePaise)}</p>}
                </div>
                {item.saleStatus === "published" && (
                  <button className="rounded-lg border px-3 py-1.5 text-xs font-semibold" onClick={async () => {
                    await fetch(`/api/v1/sales/${item.id}`, { method: "PATCH", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "sold", termsVersion: item.termsVersion }) });
                    setRefreshSeq((n) => n + 1);
                  }}>Mark sold</button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>}
  </main></AppShell>;
}

function SaleForm({ defaultVillageCode, onPublished }: {defaultVillageCode: string; onPublished:()=>void}) {
 const [message,setMessage]=useState("");
 async function publish(form:FormData){const response=await fetch("/api/v1/sales",{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:form.get("title"),category:form.get("category"),condition:form.get("condition"),description:form.get("description"),pricePaise:Math.round(Number(form.get("price"))*100),negotiable:form.get("negotiable")==="on",villageCode:form.get("villageCode"),transportModes:["self_pickup"]})});const body=await response.json().catch(()=>null);if(!response.ok){setMessage(body?.error?.message??"Could not publish. Sign in with an authorized account and check the details.");return;}setMessage("Listing published! Visible below under My Sale Listings.");onPublished();}
 return <form action={publish} className="dash-card grid max-w-2xl gap-3 p-5"><label>Equipment name<input name="title" required minLength={3} maxLength={100} className="block h-11 w-full rounded border px-2"/></label><label>Category<select name="category" className="block h-11 w-full rounded border px-2">{["tractor","pipes","pump","generator","rotavator","harvester","sprayer","plough","cultivator","seed_drill","power_tiller","trailer","spare_parts","other"].map(x=><option key={x} value={x}>{x.replaceAll("_"," ")}</option>)}</select></label><label>Condition<select name="condition" className="block h-11 w-full rounded border px-2">{["new","like_new","good","fair","needs_repair"].map(x=><option key={x}>{x}</option>)}</select></label><label>Price in rupees<input name="price" required type="number" min="1" className="block h-11 w-full rounded border px-2"/></label><label>Pickup village<select name="villageCode" defaultValue={defaultVillageCode} className="block h-11 w-full rounded border px-2">{VILLAGES.map(v=><option key={v.code} value={v.code}>{v.label}</option>)}</select></label><label>Description (min 10 characters)<textarea name="description" required minLength={10} maxLength={1500} className="block w-full rounded border p-2"/></label><label><input name="negotiable" type="checkbox"/> Price negotiable</label><button className="min-h-11 rounded-lg bg-[#11654F] font-semibold text-white">Publish equipment listing</button><p role="status">{message}</p></form>;
}
