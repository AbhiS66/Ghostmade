import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ghostmade",
    short_name: "Ghostmade",
    description: "Independent website design and custom software development.",
    start_url: "/",
    display: "browser",
    theme_color: "#f8f7f2",
    background_color: "#f8f7f2",
    icons: [192, 512].map(size => ({
      src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png",
    })),
  };
}
