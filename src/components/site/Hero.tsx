import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function Hero() {
  const [banner, setBanner] = useState<{ image_url: string; link_url: string | null } | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const load = async () => {
      const { data } = await client
        .from("banners")
        .select("image_url,link_url")
        .eq("placement", "homepage_hero")
        .eq("is_active", true)
        .order("display_order", { ascending: true, nullsFirst: false })
        .order("created_at")
        .limit(1)
        .maybeSingle();
      setBanner(data);
    };
    load();
    const channel = client
      .channel("homepage-hero-banner")
      .on("postgres_changes", { event: "*", schema: "public", table: "banners" }, load)
      .subscribe();
    return () => {
      client.removeChannel(channel);
    };
  }, []);

  if (!banner?.image_url) {
    return <section className="min-h-[520px] md:min-h-[580px]" aria-label="Homepage banner" />;
  }

  return (
    <section className="relative overflow-hidden bg-[#F7A1B8] min-h-[520px] md:min-h-[580px]">
      {banner.link_url ? (
        <a href={banner.link_url} aria-label="Open featured banner" className="absolute inset-0">
          <img
            src={banner.image_url}
            alt="Featured collection"
            loading="eager"
            fetchPriority="high"
            width={1920}
            height={700}
            className="w-full h-full object-cover"
          />
        </a>
      ) : (
        <img
          src={banner.image_url}
          alt="Featured collection"
          loading="eager"
          fetchPriority="high"
          width={1920}
          height={700}
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}
    </section>
  );
}
