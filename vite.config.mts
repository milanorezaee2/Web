import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { phpBackendDevPlugin } from "./scripts/dev-php-plugin.mjs";
import { publicSeedPlugin } from "./scripts/public-seed-plugin.mjs";
import fs from "node:fs";
import path from "node:path";

const root = import.meta.dirname;
const srcDir = path.resolve(root, "src");
const adaptersDir = path.resolve(root, "src/vite/adapters");

/**
 * خروجی نهایی دقیقاً هم‌شکل با بستهٔ capital است: تنها همین هفت قلم در dist می‌ماند
 *   assets/ · fonts/ · images/ · videos/ · .htaccess · _redirects · index.html
 * هر چیز دیگری (api، admin، icons، sw.js، manifestها، صفحه‌های آفلاین، favicon، .user.ini)
 * از خروجی حذف می‌شود تا بستهٔ آپلود تمیز و سبک باشد.
 */
const KEEP_TOP_LEVEL = new Set([
  "assets",
  "fonts",
  "images",
  "videos",
  ".htaccess",
  "_redirects",
  "index.html",
  "robots.txt",
  "sitemap.xml",
]);

function capitalLayoutPlugin(): Plugin {
  return {
    name: "rosie-capital-layout",
    apply: "build",
    closeBundle() {
      const outDir = path.resolve(root, "dist");
      if (!fs.existsSync(outDir)) return;
      const removed: string[] = [];
      for (const entry of fs.readdirSync(outDir)) {
        if (KEEP_TOP_LEVEL.has(entry)) continue;
        fs.rmSync(path.join(outDir, entry), { recursive: true, force: true });
        removed.push(entry);
      }
      if (removed.length) {
        this.warn(`[dist] حذف شد تا ساختار مطابق capital بماند: ${removed.join(", ")}`);
      }
    },
  };
}

/**
 * GitHub Pages serves the project site from a sub-path (`/Web/`) while the
 * cPanel/rosyatelier.com deploy serves it from the domain root. Vite rewrites
 * the bundle's own asset URLs, but the app also contains root-absolute paths
 * (`/images/...`, `/videos/...`, `/fonts/...`, and a few `/route` anchors) that
 * must keep working. When `--base` is not `/`, this plugin:
 *   • prefixes those literals in the emitted JS/CSS, and
 *   • injects a tiny runtime shim that fixes any root-absolute src/href that is
 *     added later (images coming from content data, anchors, srcset).
 * With the default base (`/`) it does nothing at all.
 */
const SUB_PATH_DIRS = "images|videos|fonts|data";

const SUB_PATH_SHIM = `(function(){
  var BASE="__BASE__";
  function fix(u){
    if(typeof u!=="string"||u.charAt(0)!=="/"||u.charAt(1)==="/")return u;
    if(u.indexOf(BASE)===0)return u;
    return BASE+u.slice(1);
  }
  function fixOne(el){
    if(!el||el.nodeType!==1||!el.getAttribute)return;
    var src=el.getAttribute("src");
    if(src){var f=fix(src);if(f!==src)el.setAttribute("src",f);}
    var ss=el.getAttribute("srcset");
    if(ss){var n=ss.split(",").map(function(p){var b=p.trim().split(/\\s+/);b[0]=fix(b[0]);return b.join(" ");}).join(", ");if(n!==ss)el.setAttribute("srcset",n);}
    if(el.tagName==="LINK"||el.tagName==="A"){var h=el.getAttribute("href");if(h){var g=fix(h);if(g!==h)el.setAttribute("href",g);}}
    var st=el.getAttribute("style");
    if(st&&st.indexOf("url(/")!==-1){var t=st.replace(/url\\(\\/(?!Web\\/)/g,"url("+BASE);if(t!==st)el.setAttribute("style",t);}
  }
  var SEL="img[src^='/'],source[src^='/'],video[src^='/'],video[poster^='/'],audio[src^='/'],track[src^='/'],script[src^='/'],link[href^='/'],a[href^='/'],source[srcset],img[srcset],[style*='url(/']";
  function sweep(root){
    try{
      var list=(root&&root.querySelectorAll)?root.querySelectorAll(SEL):[];
      for(var i=0;i<list.length;i++)fixOne(list[i]);
    }catch(e){}
  }
  document.addEventListener("click",function(ev){
    var t=ev.target;
    while(t&&t!==document&&!(t.tagName==="A"&&t.getAttribute&&t.getAttribute("href")))t=t.parentNode;
    if(!t||t===document)return;
    var h=t.getAttribute("href");
    if(h&&h.charAt(0)==="/"&&h.charAt(1)!=="/"&&h.indexOf(BASE)!==0){ev.preventDefault();location.href=BASE+h.slice(1);}
  },true);
  function boot(){
    sweep(document);
    if(window.MutationObserver){
      new MutationObserver(function(ms){
        for(var i=0;i<ms.length;i++){
          var m=ms[i];
          if(m.type==="attributes"){fixOne(m.target);}
          else{for(var j=0;j<m.addedNodes.length;j++){var n=m.addedNodes[j];if(n.nodeType===1){fixOne(n);sweep(n);}}}
        }
      }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src","srcset","href","style"]});
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();`;

function pagesSubPathPlugin(): Plugin {
  let base = "/";
  let active = false;

  return {
    name: "rosie-pages-subpath",
    apply: "build",
    configResolved(config) {
      base = config.base.endsWith("/") ? config.base : `${config.base}/`;
      active = base !== "/";
    },
    transformIndexHtml(html) {
      if (!active) return html;
      return [
        {
          tag: "script",
          injectTo: "head-prepend",
          children: SUB_PATH_SHIM.replace(/__BASE__/g, base),
        },
      ];
    },
    generateBundle(_options, bundle) {
      if (!active) return;
      const jsLiteral = new RegExp(`([\"'\`])/(${SUB_PATH_DIRS})/`, "g");
      const cssUrl = new RegExp(`url\\(([\\s\"']*)/(${SUB_PATH_DIRS})/`, "g");
      const rewrite = (source: string) =>
        source
          .replace(jsLiteral, (_m, quote: string, dir: string) => `${quote}${base}${dir}/`)
          .replace(cssUrl, (_m, prefix: string, dir: string) => `url(${prefix}${base}${dir}/`);

      for (const file of Object.values(bundle)) {
        if (file.type === "chunk") {
          const patched = rewrite(file.code);
          if (patched !== file.code) file.code = patched;
          continue;
        }
        if (!/\.(js|css|html)$/.test(file.fileName)) continue;
        const source =
          typeof file.source === "string" ? file.source : new TextDecoder().decode(file.source);
        const patched = rewrite(source);
        if (patched !== source) file.source = patched;
      }
    },
  };
}

export default defineConfig({
  root,
  publicDir: path.resolve(root, "public"),
  appType: "spa",
  css: {
    postcss: {
      plugins: [],
    },
  },
  plugins: [react(), tailwindcss(), capitalLayoutPlugin(), phpBackendDevPlugin(), publicSeedPlugin(), pagesSubPathPlugin()],
  define: {
    "process.env.NODE_ENV": JSON.stringify(process.env.NODE_ENV || "production"),
    "process.env.NEXT_PUBLIC_BASE_PATH": '""',
    "process.env.NEXT_PUBLIC_SITE_URL": '"https://rosyatelier.com"',
    "process.env.ROSIE_ADMIN_BYPASS": "undefined",
    "process.env.ROSIE_STACKBLITZ": '"0"',
  },
  resolve: {
    alias: [
      { find: /^next\/link$/, replacement: path.join(adaptersDir, "next-link.tsx") },
      { find: /^next\/navigation$/, replacement: path.join(adaptersDir, "next-navigation.ts") },
      { find: /^next\/image$/, replacement: path.join(adaptersDir, "next-image.tsx") },
      { find: "@", replacement: srcDir },
    ],
  },
  build: {
    outDir: path.resolve(root, "dist"),
    emptyOutDir: true,
    target: "es2020",
    sourcemap: false,
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 1400,
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
        /**
         * الگوی capital: بستهٔ عمومی به چانک‌های پایدار تقسیم می‌شود
         * (vendor-react / vendor-motion / vendor-hls / vendor-pdf / vendor-supabase)
         * تا کش مرورگر بین دیپلوی‌ها حفظ شود و پنل ادمین جدا بارگذاری شود.
         */
        manualChunks(id: string) {
          if (!id.includes("node_modules")) return undefined;
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|@remix-run)[\\/]/.test(id)) {
            return "vendor-react";
          }
          if (/[\\/]node_modules[\\/](framer-motion|motion-dom|motion-utils|motion)[\\/]/.test(id)) {
            return "vendor-motion";
          }
          if (/[\\/]node_modules[\\/]hls\.js[\\/]/.test(id)) return "vendor-hls";
          if (/[\\/]node_modules[\\/](pdf-lib|@pdf-lib|qrcode)[\\/]/.test(id)) return "vendor-pdf";
          if (/[\\/]node_modules[\\/]@supabase[\\/]/.test(id)) return "vendor-supabase";
          return "vendor";
        },
      },
    },
  },
  server: {
    host: "0.0.0.0",
    port: Number(process.env.PORT) || 5173,
    allowedHosts: true,
    strictPort: false,
  },
  preview: {
    host: "0.0.0.0",
    port: Number(process.env.PORT) || 4173,
    allowedHosts: true,
  },
});
