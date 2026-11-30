import { getStoreSettings } from "@/lib/queries/store";

export async function AnnouncementBar() {
  const settings = await getStoreSettings();
  if (!settings.announcement) return null;

  return (
    <div className="bg-black text-white">
      <p className="mx-auto flex h-9 max-w-[1600px] items-center justify-center px-4 text-center text-[10px] font-semibold uppercase tracking-[0.2em] md:text-[11px]">
        {settings.announcement}
      </p>
    </div>
  );
}
