'use client';

import React from 'react';

import type {DateTime} from '@gravity-ui/date-utils';
import {useControlledState} from '@gravity-ui/uikit';

import {DateField} from '../DateField';
import {DEFAULT_VIEWS, b, getLastColumn, getTimeFormat} from '../TimePanel/utils';
import {TimeSelection} from '../TimeSelection';
import type {RangeValue} from '../types';
import {createPlaceholderRangeValue} from '../utils/dates';
import {filterDOMProps} from '../utils/filterDOMProps';
import {useDefaultTimeZone} from '../utils/useDefaultTimeZone';

import type {RangeTimePanelPart, RangeTimePanelProps} from './types';

import '../TimePanel/TimePanel.scss';

const EMPTY_VALUE: RangeValue<DateTime | null> = {end: null, start: null};

/** Focuses the field at its first section: a focus selects the section under the caret */
function focusField(container: HTMLElement | null) {
    const input = container?.querySelector('input');
    if (input) {
        input.setSelectionRange(0, 0);
        input.focus();
    }
}

export function RangeTimePanel(props: RangeTimePanelProps) {
    const {
        ampm = false,
        className,
        disabled,
        endFieldProps,
        isTimeUnavailable,
        maxValue,
        minValue,
        readOnly,
        size,
        startFieldProps,
        style,
        timeSteps,
        views = DEFAULT_VIEWS,
    } = props;

    const [value, setValue] = useControlledState(
        props.value,
        props.defaultValue ?? EMPTY_VALUE,
        props.onUpdate,
    );
    const [activePart, setActivePart] = useControlledState(
        props.activePart,
        props.defaultActivePart ?? 'start',
        props.onActivePartUpdate,
    );

    const inputTimeZone = useDefaultTimeZone(value.start ?? value.end ?? props.placeholderValue);
    const timeZone = props.timeZone || inputTimeZone;
    const placeholder = createPlaceholderRangeValue({
        placeholderValue: props.placeholderValue,
        timeZone,
    });

    const endRef = React.useRef<HTMLDivElement>(null);

    const setPartValue = (part: RangeTimePanelPart, partValue: DateTime | null) => {
        setValue({...value, [part]: partValue});
    };

    const format = getTimeFormat(views, ampm);
    const renderField = (part: RangeTimePanelPart) => (
        <div
            ref={part === 'end' ? endRef : undefined}
            className={b('field')}
            onFocus={() => setActivePart(part)}
        >
            <DateField
                {...(part === 'start' ? startFieldProps : endFieldProps)}
                view={part === activePart ? 'normal' : 'clear'}
                format={format}
                value={value[part]}
                onUpdate={(partValue) => {
                    setPartValue(part, partValue);
                    // The clear button takes no focus, but the row is the one to fill now
                    if (!partValue) {
                        setActivePart(part);
                    }
                }}
                placeholderValue={placeholder[part]}
                minValue={minValue}
                maxValue={maxValue}
                timeZone={timeZone}
                disabled={disabled}
                readOnly={readOnly}
                size={size}
            />
        </div>
    );

    const activeValue = value[activePart];
    return (
        <div {...filterDOMProps(props)} className={b(null, className)} style={style}>
            {renderField('start')}
            {renderField('end')}
            <TimeSelection
                className={b('columns')}
                value={activeValue}
                onUpdate={(next, view) => {
                    if (!activeValue || !next.isSame(activeValue)) {
                        setPartValue(activePart, next);
                    }
                    // The focus makes the end active
                    if (activePart === 'start' && view === getLastColumn(views, ampm)) {
                        focusField(endRef.current);
                    }
                }}
                placeholderValue={placeholder[activePart]}
                views={views}
                ampm={ampm}
                minValue={minValue}
                maxValue={maxValue}
                isTimeUnavailable={isTimeUnavailable}
                timeSteps={timeSteps}
                timeZone={timeZone}
                disabled={disabled}
                readOnly={readOnly}
                size={size}
            />
        </div>
    );
}
