"use client";

import React from "react";
import { PublicSiteShell } from "@/components/PublicSiteShell";
import { CinematicExperience } from "@/components/cinematic/CinematicExperience";

export default function LandingPage() {
  return (
    <PublicSiteShell>
      <CinematicExperience />
    </PublicSiteShell>
  );
}
