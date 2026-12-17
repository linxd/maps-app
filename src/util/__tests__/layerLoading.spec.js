import { getLayersToLoad } from '../layerLoading.js'

describe('getLayersToLoad', () => {
    test('loads unloaded layers without a zoom limit immediately', () => {
        const layers = [
            { id: 'thematic1', layer: 'thematic' },
            { id: 'event1', layer: 'event' },
        ]

        expect(getLayersToLoad(layers, { mapZoom: undefined })).toEqual(layers)
    })

    test('defers zoom-limited event layers until the map zoom is in range', () => {
        const eventLayer = { id: 'event1', layer: 'event', minZoom: 5 }
        const layers = [eventLayer]

        expect(getLayersToLoad(layers, { mapZoom: undefined })).toEqual([])
        expect(getLayersToLoad(layers, { mapZoom: 4 })).toEqual([])
        expect(getLayersToLoad(layers, { mapZoom: 5 })).toEqual([eventLayer])
    })

    test('does not trigger loading for a layer that is already loading or loaded', () => {
        const layers = [
            { id: 'a', layer: 'event', isLoading: true },
            { id: 'b', layer: 'event', isLoaded: true },
            { id: 'c', layer: 'thematic', isLoaded: true },
        ]

        expect(getLayersToLoad(layers, { mapZoom: 8 })).toEqual([])
    })

    test('loads extended event data when the data table is open', () => {
        const loadedEvent = { id: 'event1', layer: 'event', isLoaded: true }
        const loadedServerCluster = {
            id: 'event2',
            layer: 'event',
            isLoaded: true,
            serverCluster: true,
        }
        const loadedExtended = {
            id: 'event3',
            layer: 'event',
            isLoaded: true,
            isExtended: true,
        }

        expect(
            getLayersToLoad([loadedEvent], {
                dataTable: 'event1',
                mapZoom: 8,
            })
        ).toEqual([loadedEvent])
        expect(
            getLayersToLoad([loadedServerCluster, loadedExtended], {
                dataTable: 'event2',
                mapZoom: 8,
            })
        ).toEqual([])
    })

    test('defers a loaded=false zoom-limited event layer when its period is synced out of range', () => {
        const layer = {
            id: 'event1',
            layer: 'event',
            minZoom: 5,
            isLoaded: false,
        }

        expect(
            getLayersToLoad([layer], { dataTable: 'event1', mapZoom: 3 })
        ).toEqual([])
        expect(
            getLayersToLoad([layer], { dataTable: 'event1', mapZoom: 6 })
        ).toEqual([layer])
    })
})
