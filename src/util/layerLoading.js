import { EVENT_LAYER } from '../constants/layers.js'
import { shouldDeferLayerLoad } from './zoomRange.js'

export const getLayersToLoad = (layers, { dataTable, mapZoom } = {}) =>
    layers.filter((layer) => {
        if (layer.isLoading) {
            return false
        }

        if (!layer.isLoaded) {
            return !shouldDeferLayerLoad(layer, mapZoom)
        }

        // Load extended event data when the data table is displayed
        return (
            layer.layer === EVENT_LAYER &&
            layer.id === dataTable &&
            !layer.isExtended &&
            !layer.serverCluster
        )
    })
