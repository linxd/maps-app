import { MIN_ZOOM, MAX_ZOOM, EVENT_LAYER } from '../constants/layers.js'

// MapLibre treats maxzoom as exclusive, so nudge it to include the chosen level
const MAX_ZOOM_EPSILON = 0.001

export const isValidZoom = (value) =>
    typeof value === 'number' && Number.isFinite(value)

export const getZoomRange = (minZoom, maxZoom) => {
    const min = isValidZoom(minZoom) ? minZoom : MIN_ZOOM
    const max = isValidZoom(maxZoom)
        ? maxZoom + MAX_ZOOM_EPSILON
        : MAX_ZOOM + MAX_ZOOM_EPSILON

    return [min, max]
}

export const isZoomInRange = (zoom, minZoom, maxZoom) => {
    if (!isValidZoom(zoom)) {
        return true
    }

    const [min, max] = getZoomRange(minZoom, maxZoom)

    return zoom >= min && zoom < max
}

export const hasZoomRange = (layer) =>
    isValidZoom(layer?.minZoom) || isValidZoom(layer?.maxZoom)

export const isZoomLimitedEventLayer = (layer) =>
    layer?.layer === EVENT_LAYER && hasZoomRange(layer)

export const shouldDeferLayerLoad = (layer, zoom) =>
    isZoomLimitedEventLayer(layer) &&
    (!isValidZoom(zoom) || !isZoomInRange(zoom, layer.minZoom, layer.maxZoom))

const collectStyleLayers = (layer, seen = new Set()) => {
    if (!layer || typeof layer !== 'object' || seen.has(layer)) {
        return []
    }

    seen.add(layer)

    if (typeof layer.getLayers === 'function') {
        const styleLayers = layer.getLayers()

        if (Array.isArray(styleLayers) && styleLayers.length) {
            return styleLayers.filter(
                (styleLayer) => styleLayer && typeof styleLayer.id === 'string'
            )
        }
    }

    if (Array.isArray(layer._layers)) {
        return layer._layers.flatMap((child) => collectStyleLayers(child, seen))
    }

    return []
}

export const applyLayerZoomRange = (map, layer, { minZoom, maxZoom }) => {
    const mapgl = map?.getMapGL?.()

    if (!mapgl || !layer) {
        return
    }

    const [min, max] = getZoomRange(minZoom, maxZoom)

    collectStyleLayers(layer).forEach((styleLayer) => {
        // Update the maps-gl style spec so the range survives basemap style changes
        styleLayer.minzoom = min
        styleLayer.maxzoom = max

        if (
            typeof mapgl.getLayer === 'function' &&
            typeof mapgl.setLayerZoomRange === 'function' &&
            mapgl.getLayer(styleLayer.id)
        ) {
            mapgl.setLayerZoomRange(styleLayer.id, min, max)
        }
    })
}
