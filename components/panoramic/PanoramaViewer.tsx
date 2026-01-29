"use client";

import { useEffect, useRef, useState } from "react";
import { loadPannellum } from "@/lib/pannellumLoader";
import type { FloorConfig, TimeKey } from "@/lib/panoramaConfig";

type Props = {
  floors: FloorConfig[];
  activeFloor: number;
  activeTime: TimeKey;
  onReady?: (instance?: any) => void;
};

export function PanoramaViewer({ floors, activeFloor, activeTime, onReady }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<any>(null);
  const lastSceneRef = useRef<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Preload and resolve an Image element with crossOrigin + extension/local fallbacks
  const preloadImage = (url: string) =>
    new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      if (/^https?:\/\//i.test(url)) {
        img.crossOrigin = "anonymous";
      }
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });

  const resolvePanoramaImage = async (view: { image: string; fallbackLocal?: string }): Promise<HTMLImageElement> => {
    const url = view.image;
    const primary = await preloadImage(url);
    if (primary) return primary;
    const altUrl = url.endsWith(".jpg") || url.endsWith(".jpeg")
      ? url.replace(/\.jpe?g$/i, ".png")
      : url.endsWith(".png")
      ? url.replace(/\.png$/i, ".jpg")
      : url;
    const alt = altUrl !== url ? await preloadImage(altUrl) : null;
    if (alt) return alt;
    if (view.fallbackLocal) {
      const local = await preloadImage(view.fallbackLocal);
      if (local) return local;
    }
    const img = new Image();
    if (/^https?:\/\//i.test(url)) {
      img.crossOrigin = "anonymous";
    }
    img.src = url;
    console.warn("Panorama asset missing or failed to preload:", url);
    return img;
  };

  const buildSceneConfig = (imageEl: HTMLImageElement, view: { hfov?: number; defaultYaw?: number; defaultPitch?: number }) => {
    return {
      type: "equirectangular",
      // Provide a preloaded Image element and enable dynamic mode to avoid XHR + FileReader
      panorama: imageEl,
      dynamic: true,
      dynamicUpdate: false,
      hfov: view.hfov ?? 90,
      yaw: view.defaultYaw ?? 0,
      pitch: view.defaultPitch ?? 0,
      autoLoad: true,
      showControls: false,
    } as const;
  };

  // init once
  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const pannellum = await loadPannellum();
        if (!mounted || !containerRef.current) return;

      

      // build scenes from config
      const scenes: Record<string, any> = {};
      for (const floor of floors) {
        for (const time of Object.keys(floor.views) as TimeKey[]) {
          const view = floor.views[time];
          const id = `floor-${floor.id}-${time}`;
          const imageEl = await resolvePanoramaImage(view);
          scenes[id] = buildSceneConfig(imageEl, { hfov: view.hfov, defaultYaw: view.defaultYaw, defaultPitch: view.defaultPitch });
      }
      }

      const firstId = `floor-${activeFloor}-${activeTime}`;
      viewerRef.current = (pannellum as any).viewer(containerRef.current!, {
        default: {
          firstScene: firstId,
          sceneFadeDuration: 800,
        },
        scenes,
      });

      lastSceneRef.current = firstId;
      onReady?.(viewerRef.current);
      } catch (e: any) {
        console.error("Failed to initialize panorama viewer:", e);
        setError("Failed to load panorama engine. Please check your network.");
      }
    })();

    return () => {
      mounted = false;
      if (viewerRef.current?.destroy) viewerRef.current.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // switch scenes when floor/time changes
  useEffect(() => {
    const v = viewerRef.current;
    if (!v) return;

    const targetId = `floor-${activeFloor}-${activeTime}`;
    if (targetId === lastSceneRef.current) return;

    // preserve yaw/pitch/fov
    const yaw = v.getYaw();
    const pitch = v.getPitch();
    const hfov = v.getHfov();

    // Ensure the target scene exists; if missing add it dynamically from config
    const cfg = v.getConfig?.();
    const hasScene = !!cfg?.scenes?.[targetId];
    if (!hasScene) {
      const floorCfg = floors.find((f) => f.id === activeFloor);
      const viewCfg = floorCfg?.views?.[activeTime];
      if (!viewCfg) {
        console.error("Scene config missing for", targetId);
        return;
      }
      // Build a dynamic scene on demand using the same preload/resolve logic
      let sceneConfig: any;
      resolvePanoramaImage(viewCfg)
        .then((img) => {
          sceneConfig = buildSceneConfig(img, { hfov: viewCfg.hfov, defaultYaw: viewCfg.defaultYaw, defaultPitch: viewCfg.defaultPitch });
          try {
            v.addScene?.(targetId, sceneConfig);
            console.debug("Added missing scene", { targetId, sceneConfig });
            // After adding, load the scene with preserved view values
            try {
              v.loadScene(targetId, pitch, yaw, hfov);
            } catch (e) {
              console.error("loadScene error post-add, retrying default", e);
              v.loadScene(targetId);
            }
            lastSceneRef.current = targetId;
          } catch (e) {
            console.error("Failed adding scene", e);
          }
        })
        .catch((e) => {
          console.error("Failed to resolve panorama image for scene", targetId, e);
        });
      // Defer further processing until the scene is added and loaded
      return;
    }

    console.debug("Switching scene", { targetId, yaw, pitch, hfov });
    try {
      // Use Pannellum's documented signature: (id, pitch?, yaw?, hfov?, fadeDuration?)
      v.loadScene(targetId, pitch, yaw, hfov);
    } catch (e) {
      console.error("loadScene error with preserved view values, retrying default", e);
      try {
        v.loadScene(targetId);
      } catch (err) {
        console.error("loadScene default retry failed", err);
        setError("Failed to load the selected panorama scene.");
        return;
      }
    }

    lastSceneRef.current = targetId;
  }, [activeFloor, activeTime]);

  return (
    <div
      ref={containerRef}
      className="relative flex items-center justify-center w-full h-full rounded-3xl overflow-hidden bg-[radial-gradient(circle_at_top,_#111827,_#020817)]"
      aria-label="360 degree panoramic building view"
      role="img"
    >
      {error && (
        <div className="absolute inset-0 flex items-center justify-center text-center p-6 text-sm text-slate-200 bg-slate-900/60">
          <div>
            <p className="mb-2 font-medium">{error}</p>
            <p className="opacity-80">Try reloading the page or checking if the CDN is blocked. We now try multiple sources automatically.</p>
          </div>
        </div>
      )}
    </div>
  );
}
