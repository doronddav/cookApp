import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [
		react(),
		VitePWA({
			// Our own service worker (src/sw.js) so it can handle push notifications.
			strategies: "injectManifest",
			srcDir: "src",
			filename: "sw.js",
			registerType: "autoUpdate",
			injectRegister: "auto",
			injectManifest: {
				globPatterns: ["**/*.{js,css,html,svg,png,jpg,jpeg,webp,woff2}"],
				maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
			},
			manifest: {
				name: "T.D.N.G Cooking App",
				short_name: "T.D.N.G",
				description: "ספר המתכונים שלי",
				lang: "he",
				dir: "rtl",
				start_url: "/",
				scope: "/",
				display: "standalone",
				orientation: "portrait",
				background_color: "#faf7f2",
				theme_color: "#444444",
				icons: [
					{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
					{ src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
					{
						src: "/icons/maskable-512.png",
						sizes: "512x512",
						type: "image/png",
						purpose: "maskable",
					},
				],
			},
		}),
	],
});
