import PropTypes from 'prop-types'
import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { setAggregations } from '../../actions/aggregations.js'
import { setFeatureProfile } from '../../actions/feature.js'
import {
    openContextMenu,
    closeCoordinatePopup,
    setMapZoom,
} from '../../actions/map.js'
import useBasemapConfig from '../../hooks/useBasemapConfig.js'
import { isZoomLimitedEventLayer } from '../../util/zoomRange.js'
import MapLoadingMask from './MapLoadingMask.jsx'
import MapName from './MapName.jsx'
import MapView from './MapView.jsx'

const MapContainer = ({ resizeCount, setMap }) => {
    const { basemap, coordinatePopup, mapViews, bounds } = useSelector(
        (state) => state.map
    )
    const interpretationModalOpen = useSelector(
        (state) => !!state.interpretation.id
    )
    const feature = useSelector((state) => state.feature)
    const { layersSorting } = useSelector((state) => state.ui)
    const basemapConfig = useBasemapConfig(basemap)
    const dispatch = useDispatch()

    const loadedMapViews = mapViews.filter((layer) => layer.isLoaded)
    const isLoading = mapViews.some(
        (layer) => !layer.isLoaded && !isZoomLimitedEventLayer(layer)
    )

    return (
        <>
            <MapName />
            <MapView
                isPlugin={false}
                basemap={basemapConfig}
                layers={loadedMapViews}
                bounds={bounds}
                feature={feature}
                openContextMenu={(config) => dispatch(openContextMenu(config))}
                coordinatePopup={coordinatePopup}
                interpretationModalOpen={interpretationModalOpen}
                closeCoordinatePopup={() => dispatch(closeCoordinatePopup())}
                setAggregations={(data) => dispatch(setAggregations(data))}
                setFeatureProfile={(val) => dispatch(setFeatureProfile(val))}
                resizeCount={resizeCount}
                setMapObject={setMap}
                setMapZoom={(zoom) => dispatch(setMapZoom(zoom))}
                layersSorting={layersSorting}
            />
            {isLoading && <MapLoadingMask />}
        </>
    )
}

MapContainer.propTypes = {
    resizeCount: PropTypes.number.isRequired,
    setMap: PropTypes.func.isRequired,
}

export default MapContainer
