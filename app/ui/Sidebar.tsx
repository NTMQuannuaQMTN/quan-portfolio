import { Briefcase, GraduationCap, Mail, MapPin } from "lucide-react";
import type { SiteData } from "@/lib/types";
import { Card, CardTitle } from "./Card";

export function IntroCard({ site }: { site: SiteData }) {
  const { profile } = site;
  const currentJob = site.experiences[0];
  const currentSchool = site.education[0];

  return (
    <Card>
      <CardTitle>Intro</CardTitle>
      <p className="text-center text-[15px] leading-relaxed">{profile.tagline}</p>
      <hr className="my-4 border-line" />
      <ul className="space-y-3 text-[15px]">
        {currentJob && (
          <li className="flex gap-3">
            <Briefcase size={20} className="mt-0.5 shrink-0 text-muted" />
            <span>
              {currentJob.role} at <strong>{currentJob.company}</strong>
            </span>
          </li>
        )}
        {currentSchool && (
          <li className="flex gap-3">
            <GraduationCap size={20} className="mt-0.5 shrink-0 text-muted" />
            <span>
              Studies at <strong>{currentSchool.school}</strong>
            </span>
          </li>
        )}
        {profile.location && (
          <li className="flex gap-3">
            <MapPin size={20} className="mt-0.5 shrink-0 text-muted" />
            <span>
              Lives in <strong>{profile.location}</strong>
            </span>
          </li>
        )}
        {profile.email && (
          <li className="flex gap-3">
            <Mail size={20} className="mt-0.5 shrink-0 text-muted" />
            <a href={`mailto:${profile.email}`} className="break-all hover:text-accent">
              {profile.email}
            </a>
          </li>
        )}
      </ul>
    </Card>
  );
}
