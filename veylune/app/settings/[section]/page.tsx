import { notFound } from "next/navigation";
import { SettingsHeader } from "@/components/settings/SettingsUI";
import { SectionBody } from "@/components/settings/Sections";
import { SECTIONS, type SectionId } from "@/components/settings/meta";

export function generateStaticParams() {
  return (Object.keys(SECTIONS) as SectionId[]).map((section) => ({ section }));
}
export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const s = SECTIONS[section as SectionId];
  return { title: s ? s.title : "Pengaturan" };
}

export default async function SettingsSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const id = section as SectionId;
  const meta = SECTIONS[id];
  if (!meta) notFound();
  return (
    <div className="pb-10">
      <SettingsHeader title={meta.title} />
      <div className="pt-2"><SectionBody id={id} /></div>
    </div>
  );
}
