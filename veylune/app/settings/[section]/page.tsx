import { notFound } from "next/navigation";
import { SettingsHeader } from "@/components/settings/SettingsUI";
import { SectionBody } from "@/components/settings/Sections";
import { SECTIONS, type SectionId } from "@/components/settings/meta";

export function generateStaticParams() {
  return (Object.keys(SECTIONS) as SectionId[]).map((section) => ({ section }));
}
export function generateMetadata({ params }: { params: { section: string } }) {
  const s = SECTIONS[params.section as SectionId];
  return { title: s ? s.title : "Pengaturan" };
}

export default function SettingsSectionPage({ params }: { params: { section: string } }) {
  const id = params.section as SectionId;
  const meta = SECTIONS[id];
  if (!meta) notFound();
  return (
    <div className="pb-10">
      <SettingsHeader title={meta.title} />
      <div className="pt-2"><SectionBody id={id} /></div>
    </div>
  );
}
