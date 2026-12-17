import Link from "next/link";
import { PublicSiteShell } from "@/components/PublicSiteShell";

export default function NotFound() {
  return (
    <PublicSiteShell>
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-[28px] font-bold text-[#062756]">Page not found</h1>
        <p className="text-[15px] text-[#334E68]">
          The page you are looking for does not exist or has moved.
        </p>
        <Link
          href="/"
          className="inline-flex h-10 px-5 rounded-xl bg-[#007A6E] text-white text-[14px] font-semibold items-center"
        >
          Back to FarmWise Home
        </Link>
      </div>
    </PublicSiteShell>
  );
}
