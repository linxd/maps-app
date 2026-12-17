import { render, screen, waitFor } from '@testing-library/react'
import React from 'react'
import getBasemapConfig from '../../../util/getBasemapConfig.js'
import { fetchMap } from '../../../util/requests.js'
import MapContainer from '../MapContainer.jsx'

jest.mock('@dhis2/app-runtime', () => ({
    useDataEngine: () => ({}),
}))
jest.mock('../../cachedDataProvider/CachedDataProvider.jsx', () => ({
    useCachedData: () => ({
        systemSettings: { keyDefaultBaseMap: 'osmLight' },
    }),
}))
jest.mock('../../../util/requests.js', () => ({
    fetchMap: jest.fn(),
}))
jest.mock('../../../util/getBasemapConfig.js', () => jest.fn())
jest.mock('../Map.jsx', () => {
    const MockMap = ({ basemap }) => (
        <div
            data-test="plugin-map"
            data-basemap-opacity={String(basemap?.opacity)}
        />
    )
    return MockMap
})

const basemapConfig = {
    basemap: {
        id: 'sentinel2eox',
        name: 'Sentinel-2 EOX',
        config: { type: 'tileLayer' },
    },
}

describe('Plugin MapContainer basemap opacity', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        getBasemapConfig.mockResolvedValue(basemapConfig)
    })

    test('keeps saved basemap opacity when loading a saved map', async () => {
        fetchMap.mockResolvedValue({
            name: 'Saved map',
            basemap: { id: 'sentinel2eox', opacity: 0.45, isVisible: true },
            mapViews: [],
        })

        render(<MapContainer visualization={{ id: 'map-id' }} />)

        await waitFor(() =>
            expect(screen.getByTestId('plugin-map')).toBeTruthy()
        )
        expect(screen.getByTestId('plugin-map').dataset.basemapOpacity).toBe(
            '0.45'
        )
    })

    test('keeps basemap opacity from inline visualization config', async () => {
        render(
            <MapContainer
                visualization={{
                    name: 'Inline map',
                    basemaps: [
                        { id: 'sentinel2eox', opacity: 0.52, hidden: false },
                    ],
                    mapViews: [],
                }}
            />
        )

        await waitFor(() =>
            expect(screen.getByTestId('plugin-map')).toBeTruthy()
        )
        expect(screen.getByTestId('plugin-map').dataset.basemapOpacity).toBe(
            '0.52'
        )
    })
})
