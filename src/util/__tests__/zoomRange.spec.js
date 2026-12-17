import {
    applyLayerZoomRange,
    getZoomRange,
    hasZoomRange,
    isZoomInRange,
    isZoomLimitedEventLayer,
    isValidZoom,
    shouldDeferLayerLoad,
} from '../zoomRange.js'

describe('zoomRange utilities', () => {
    test('validates numeric zoom values', () => {
        expect(isValidZoom(0)).toBe(true)
        expect(isValidZoom(18)).toBe(true)
        expect(isValidZoom('5')).toBe(false)
        expect(isValidZoom(NaN)).toBe(false)
        expect(isValidZoom(undefined)).toBe(false)
    })

    test('uses full range defaults and inclusive max zoom', () => {
        expect(getZoomRange(undefined, undefined)).toEqual([0, 18.001])
        expect(getZoomRange(3, undefined)).toEqual([3, 18.001])
        expect(getZoomRange(undefined, 10)).toEqual([0, 10.001])
        expect(getZoomRange(4, 12)).toEqual([4, 12.001])
    })

    test('treats maxZoom as inclusive', () => {
        expect(isZoomInRange(4, 4, 12)).toBe(true)
        expect(isZoomInRange(12, 4, 12)).toBe(true)
        expect(isZoomInRange(12.002, 4, 12)).toBe(false)
        expect(isZoomInRange(3.9, 4, 12)).toBe(false)
        expect(isZoomInRange(undefined, 4, 12)).toBe(true)
    })

    test('updates style layer specs and live map layers', () => {
        const styleLayers = [{ id: 'fill' }, { id: 'line' }]
        const mapgl = {
            getLayer: jest.fn((id) => (id === 'fill' ? {} : null)),
            setLayerZoomRange: jest.fn(),
        }
        const map = { getMapGL: () => mapgl }
        const layer = { getLayers: () => styleLayers }

        applyLayerZoomRange(map, layer, { minZoom: 5, maxZoom: 9 })

        expect(styleLayers).toEqual([
            { id: 'fill', minzoom: 5, maxzoom: 9.001 },
            { id: 'line', minzoom: 5, maxzoom: 9.001 },
        ])
        expect(mapgl.setLayerZoomRange).toHaveBeenCalledTimes(1)
        expect(mapgl.setLayerZoomRange).toHaveBeenCalledWith('fill', 5, 9.001)
    })

    test('updates nested layer groups', () => {
        const childStyleLayer = { id: 'groupChild' }
        const secondChildStyleLayer = { id: 'groupChild2' }
        const group = {
            _layers: [
                { getLayers: () => [childStyleLayer] },
                { getLayers: () => [secondChildStyleLayer] },
            ],
        }
        const mapgl = {
            getLayer: () => null,
            setLayerZoomRange: jest.fn(),
        }
        const map = { getMapGL: () => mapgl }

        applyLayerZoomRange(map, group, { minZoom: undefined, maxZoom: 7 })

        expect(childStyleLayer).toEqual({
            id: 'groupChild',
            minzoom: 0,
            maxzoom: 7.001,
        })
        expect(secondChildStyleLayer).toEqual({
            id: 'groupChild2',
            minzoom: 0,
            maxzoom: 7.001,
        })
        expect(mapgl.setLayerZoomRange).not.toHaveBeenCalled()
    })

    test('does nothing without mapgl or layer', () => {
        expect(() =>
            applyLayerZoomRange(null, { getLayers: () => [{ id: 'a' }] }, {})
        ).not.toThrow()
        expect(() =>
            applyLayerZoomRange({ getMapGL: () => ({}) }, null, {})
        ).not.toThrow()
    })

    test('detects event layers with a configured zoom range', () => {
        expect(hasZoomRange({ minZoom: 5 })).toBe(true)
        expect(hasZoomRange({ maxZoom: 10 })).toBe(true)
        expect(hasZoomRange({ minZoom: '5' })).toBe(false)
        expect(hasZoomRange({})).toBe(false)
        expect(isZoomLimitedEventLayer({ layer: 'event', minZoom: 5 })).toBe(
            true
        )
        expect(isZoomLimitedEventLayer({ layer: 'thematic', minZoom: 5 })).toBe(
            false
        )
        expect(isZoomLimitedEventLayer({ layer: 'event' })).toBe(false)
    })

    test('defers loading of zoom-limited event layers until zoom is known and in range', () => {
        const layer = { layer: 'event', minZoom: 5, maxZoom: 10 }

        expect(shouldDeferLayerLoad(layer, undefined)).toBe(true)
        expect(shouldDeferLayerLoad(layer, 4.9)).toBe(true)
        expect(shouldDeferLayerLoad(layer, 5)).toBe(false)
        expect(shouldDeferLayerLoad(layer, 10)).toBe(false)
        expect(shouldDeferLayerLoad(layer, 10.1)).toBe(true)
        expect(shouldDeferLayerLoad(layer, 8.5)).toBe(false)
        expect(shouldDeferLayerLoad({ layer: 'event' }, undefined)).toBe(false)
        expect(
            shouldDeferLayerLoad(
                { layer: 'thematic', minZoom: 5, maxZoom: 10 },
                undefined
            )
        ).toBe(false)
    })
})
