import i18n from '@dhis2/d2-i18n'
import { InputField } from '@dhis2/ui'
import cx from 'classnames'
import PropTypes from 'prop-types'
import React, { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setMaxZoom, setMinZoom } from '../../../actions/layerEdit.js'
import { MIN_ZOOM, MAX_ZOOM } from '../../../constants/layers.js'
import { isValidZoom } from '../../../util/zoomRange.js'
import styles from './styles/ZoomRange.module.css'

const toDisplay = (value) => (isValidZoom(value) ? String(value) : '')

const clampZoom = (value) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value))

const ZoomInput = ({ label, value, onChange }) => {
    const [inputValue, setInputValue] = useState(toDisplay(value))
    const focused = useRef(false)

    useEffect(() => {
        if (!focused.current) {
            setInputValue(toDisplay(value))
        }
    }, [value])

    return (
        <InputField
            dense={true}
            type="number"
            min={String(MIN_ZOOM)}
            max={String(MAX_ZOOM)}
            step="1"
            label={label}
            value={inputValue}
            inputWidth="110px"
            onChange={({ value: nextValue }) => {
                setInputValue(nextValue)
                if (nextValue === '') {
                    onChange(undefined)
                    return
                }
                const parsed = Number(nextValue)
                if (
                    Number.isInteger(parsed) &&
                    parsed >= MIN_ZOOM &&
                    parsed <= MAX_ZOOM
                ) {
                    onChange(parsed)
                }
            }}
            onFocus={() => {
                focused.current = true
            }}
            onBlur={() => {
                focused.current = false
                if (inputValue === '') {
                    onChange(undefined)
                    setInputValue('')
                    return
                }
                const parsed = Number.parseInt(inputValue, 10)
                if (Number.isNaN(parsed)) {
                    setInputValue(toDisplay(value))
                    return
                }
                const clamped = clampZoom(parsed)
                onChange(clamped)
                setInputValue(String(clamped))
            }}
        />
    )
}

ZoomInput.propTypes = {
    label: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired,
    value: PropTypes.number,
}

const ZoomRange = ({ className }) => {
    const dispatch = useDispatch()
    const minZoom = useSelector((state) => state.layerEdit?.minZoom)
    const maxZoom = useSelector((state) => state.layerEdit?.maxZoom)
    const handleMinZoomChange = (value) => dispatch(setMinZoom(value))
    const handleMaxZoomChange = (value) => dispatch(setMaxZoom(value))
    const hasRangeError =
        isValidZoom(minZoom) && isValidZoom(maxZoom) && minZoom > maxZoom

    return (
        <div
            className={cx(styles.zoomRange, className)}
            data-test="zoom-range"
        >
            <div className={styles.title}>
                {i18n.t('Visible zoom range')}
            </div>
            <div className={styles.fields}>
                <ZoomInput
                    label={i18n.t('Min zoom')}
                    value={minZoom}
                    onChange={handleMinZoomChange}
                />
                <ZoomInput
                    label={i18n.t('Max zoom')}
                    value={maxZoom}
                    onChange={handleMaxZoomChange}
                />
            </div>
            {hasRangeError && (
                <div className={styles.error}>
                    {i18n.t('Min zoom cannot be greater than max zoom')}
                </div>
            )}
            <div className={styles.help}>
                {i18n.t(
                    'Zoom levels {{min}}-{{max}} ({{min}} = world view, {{max}} = most detailed). Leave empty for no limit.',
                    { min: MIN_ZOOM, max: MAX_ZOOM }
                )}
            </div>
        </div>
    )
}

ZoomRange.propTypes = {
    className: PropTypes.string,
}

export default ZoomRange
