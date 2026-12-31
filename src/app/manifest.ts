import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Doo ShvXm",
    short_name: "Doo ShvXm",
    description: "Fast-Switch Productivity • Gym • Trading",
    start_url: "/",
    display: "standalone",
    background_color: "#E7ECF6",
    theme_color: "#5B62F6",
    orientation: "any",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
