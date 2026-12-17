import { render, screen, waitFor } from '@testing-library/react'
import React from 'react'
import { useDispatch } from 'react-redux'
import { LAYER_EDIT_STYLE_DATA_ITEM_OPTIONS_SET } from '../../../constants/actionTypes.js'
import useOptionSet from '../../../hooks/useOptionSet.js'
import OptionSetStyle from '../OptionSetStyle.jsx'

jest.mock('@dhis2/d2-i18n', () => ({
    t: (str, values) =>
        str.replace(/{{\s*(\w+)\s*}}/g, (_, key) => values?.[key] ?? ''),
    addResources: jest.fn(),
    addResourceBundle: jest.fn(),
}))
jest.mock('@dhis2/ui', () => ({
    Help: ({ children }) => <div>{children}</div>,
    CircularLoader: () => <div>Loading</div>,
}))
jest.mock('react-redux', () => ({
    useDispatch: jest.fn(),
}))
jest.mock('../../../hooks/useOptionSet.js', () => jest.fn())

const createOptions = (count) =>
    Array.from({ length: count }, (_, index) => ({
        id: `option-${index + 1}`,
        name: `Option ${index + 1}`,
    }))

const renderStyle = (count) => {
    const dispatch = jest.fn()
    useDispatch.mockReturnValue(dispatch)
    useOptionSet.mockReturnValue({
        optionSet: {
            id: 'option-set-1',
            options: createOptions(count),
        },
    })

    render(<OptionSetStyle styledOptionSet={{ id: 'option-set-1' }} />)

    return dispatch
}

describe('OptionSetStyle', () => {
    test('allows styling an option set with 218 options', async () => {
        const dispatch = renderStyle(218)

        await waitFor(() => expect(dispatch).toHaveBeenCalled())

        const action = dispatch.mock.calls[0][0]
        expect(action.type).toBe(LAYER_EDIT_STYLE_DATA_ITEM_OPTIONS_SET)
        expect(action.options).toHaveLength(218)
        expect(action.options[0]).toEqual(
            expect.objectContaining({
                id: 'option-1',
                name: 'Option 1',
                style: { color: expect.any(String) },
            })
        )
    })

    test('allows styling an option set with 300 options', async () => {
        const dispatch = renderStyle(300)

        await waitFor(() => expect(dispatch).toHaveBeenCalled())
        expect(dispatch.mock.calls[0][0].options).toHaveLength(300)
    })

    test('warns and skips styling when options exceed 300', async () => {
        const dispatch = renderStyle(301)

        expect(
            await screen.findByText(
                'This data element has too many options (301). Max options for styling is 300.'
            )
        ).toBeInTheDocument()
        expect(dispatch).not.toHaveBeenCalled()
    })
})
