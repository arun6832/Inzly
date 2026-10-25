"use client";

import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet.heat";
import { HotZone } from "@/lib/geoUtils";

if (typeof window !== "undefined") {
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    const canvasPrototype = HTMLCanvasElement.prototype as unknown as {
        getContext: (type: string, attributes?: Record<string, unknown>) => RenderingContext | null;
    };

    canvasPrototype.getContext = function(type: string, attributes?: Record<string, unknown>) {
        if (type === "2d") {
            const nextAttributes = { ...attributes, willReadFrequently: true };
            return originalGetContext.call(this, type, nextAttributes);
        }
        return originalGetContext.call(this, type, attributes);
    };
}

interface HeatmapLayerProps {
    points: [number, number, number][]; // [lat, lng, intensity]
}

/**
 * A declarative React-Leaflet component for the Leaflet.heat plugin.
 * Handles automatic cleanup and point updates.
 */
export default function HeatmapLayer({ points }: HeatmapLayerProps) {
    const map = useMap();

    useEffect(() => {
        if (!map) return;

        const heatLayer = (L as typeof L & { heatLayer?: (data: [number, number, number][], options: Record<string, unknown>) => L.Layer }).heatLayer?.(points, {
            radius: 40,
            blur: 30,
            maxZoom: 15,
            gradient: {
                0.2: '#00ff00',
                0.5: '#ffff00',
                0.8: '#ff8c00',
                1.0: '#ff0000',
            }
        }) ?? null;

        if (!heatLayer) return;
        heatLayer.addTo(map);

        return () => {
            map.removeLayer(heatLayer);
        };
    }, [map, points]);

    return null;
}
