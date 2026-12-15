'use client';

import React from 'react';

import type {DateTime} from '@gravity-ui/date-utils';
import {useControlledState} from '@gravity-ui/uikit';

import {TimePanelField} from '../TimePanel/TimePanelField';
import {DEFAULT_VIEWS, b, getLastColumn, getTimeFormat} from '../TimePanel/utils';
import {TimeSelection} from '../TimeSelection';
import type {TimeSelectionView} from '../TimeSelection';
import {getColumns} from '../TimeSelection/utils';
import type {RangeValue} from '../types';
import {createPlaceholderRangeValue} from '../utils/dates';
import {filterDOMProps} from '../utils/filterDOMProps';
import {useDefaultTimeZone} from '../utils/useDefaultTimeZone';

import {i18n} from './i18n';
import type {RangeTimePanelPart, RangeTimePanelProps} from './types';

import '../TimePanel/TimePanel.scss';

const EMPTY_VALUE: RangeValue<DateTime | null> = {end: null, start: null};

const VIEW_UNITS = {
    hours: 'hour',
    milliseconds: 'millisecond',
    minutes: 'minute',
    seconds: 'second',
} as const;

/** Moves the value to the end of the smallest unit of the views */
function endOfViews(value: DateTime, views: TimeSelectionView[]) {
    const column = getColumns(views, false).at(-1);
    return column && column !== 'meridiem' ? value.endOf(VIEW_UNITS[column]) : value;
}

/**
 * Focuses the field at its first section, unless it has the focus: a focus selects the section
 * under the caret
 */
function focusField(container: HTMLElement | null) {
    const input = container?.querySelector('input');
    if (input && input !== input.ownerDocument.activeElement) {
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

    const {t} = i18n.useTranslation();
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

    const fieldRefs = {
        end: React.useRef<HTMLDivElement>(null),
        start: React.useRef<HTMLDivElement>(null),
    };

    const setPartValue = (part: RangeTimePanelPart, partValue: DateTime | null) => {
        const current = value[part];
        if (partValue !== current && !(partValue && current && partValue.isSame(current))) {
            setValue({...value, [part]: partValue});
        }
    };

    const labels = {
        end: endFieldProps?.label ?? t('To'),
        start: startFieldProps?.label ?? t('From'),
    };
    const format = getTimeFormat(views, ampm);
    const renderField = (part: RangeTimePanelPart) => (
        <TimePanelField
            {...(part === 'start' ? startFieldProps : endFieldProps)}
            label={labels[part]}
            labelTwin={labels[part === 'start' ? 'end' : 'start']}
            active={!disabled && part === activePart}
            onRowFocus={() => setActivePart(part)}
            rowRef={fieldRefs[part]}
            format={format}
            value={value[part]}
            onUpdate={(partValue) => {
                // A typed end takes the end of its last unit, as a pick in the columns gives
                // and as RangeDateField does with its end
                setPartValue(
                    part,
                    part === 'end' && partValue ? endOfViews(partValue, views) : partValue,
                );
                // The clear button takes no focus: moving it into the field makes the part active,
                // so typing and the columns edit the same part. Erasing the field from the keyboard
                // leaves the caret where it is
                if (!partValue) {
                    focusField(fieldRefs[part].current);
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
    );

    const activeValue = value[activePart];
    return (
        <div {...filterDOMProps(props)} className={b(null, className)} style={style}>
            {renderField('start')}
            {renderField('end')}
            <TimeSelection
                // New columns stand at the value of the new part at once, without a scroll
                key={activePart}
                className={b('columns')}
                value={activeValue}
                onUpdate={(next, view) => {
                    setPartValue(activePart, next);
                    // The focus makes the end active
                    if (activePart === 'start' && view === getLastColumn(views, ampm)) {
                        focusField(fieldRefs.end.current);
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
