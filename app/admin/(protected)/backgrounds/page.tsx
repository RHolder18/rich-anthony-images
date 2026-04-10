import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import AdminBackgroundCreateForm from "@/app/components/admin/AdminBackgroundCreateForm";
import BackgroundCard from "@/app/components/admin/BackgroundCard";
import { resolvePublicImageUrl } from "@/lib/db/storage";

const inputCls = "w-full rounded-md border border-white/20 bg-white/[0.06] px-4 py-3 font-montserrat text-base text-white placeholder-white/40 transition-colors duration-200 focus:border-white/50 focus:outline-none";
const labelCls = "mb-1 font-montserrat text-base text-white/70";

export default async function AdminBackgroundsPage() {
  const supabase = createSupabaseAdminClient();
  const { data: backgrounds } = await supabase
    .from("backgrounds")
    .select("id,image_path,alt_text,active,sort_order")
    .order("sort_order", { ascending: true, nullsFirst: true });
  const backgroundImageNames = (backgrounds ?? [])
    .map((bg) => bg.image_path?.split("/").pop())
    .filter(Boolean) as string[];

  return (
    <main className="flex flex-col gap-16">
      {/* Page header */}
      <div>
        <p className={labelCls}>Background Manager</p>
        <h1 className="mt-3 font-cormorant text-4xl font-light text-white">Homepage Slideshow</h1>
        <p className="mt-2 font-montserrat text-base text-zinc-300">
          These images appear on your homepage as the main rotating background.
        </p>
      </div>

      {/* Visual grid of existing backgrounds — image-first */}
      <section>
        <h2 className="mb-2 font-cormorant text-2xl font-light text-white">Current slides</h2>
        <p className="mb-8 font-montserrat text-sm uppercase tracking-[0.3em] text-white/70">
          {(backgrounds ?? []).length} total
        </p>
        {(backgrounds ?? []).length === 0 ? (
          <div className="flex flex-col gap-3 py-16 text-center font-montserrat text-base text-zinc-300">
            <p>No homepage images yet.</p>
            <p>Upload a background below — it will appear immediately on your homepage.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {(backgrounds ?? []).map((bg) => {
              const imageUrl = bg.image_path ? resolvePublicImageUrl(bg.image_path) : null;
              return (
                <BackgroundCard key={bg.id} bg={bg} imageUrl={imageUrl} />
              );
            })}
          </div>
        )}
      </section>

      {/* Add new slide */}
      <section className="border-t border-white/[0.08] pt-12">
        <h2 className="mb-8 font-cormorant text-2xl font-light text-white">Add background</h2>
        <p className="-mt-6 mb-8 font-montserrat text-sm text-white/50">
          Appears on: Homepage background
        </p>
        <AdminBackgroundCreateForm
          inputCls={inputCls}
          labelCls={labelCls}
          existingNames={backgroundImageNames}
        />
      </section>
    </main>
  );
}

