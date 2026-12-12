'use client';

import type {DateTime} from '@gravity-ui/date-utils';
import {useControlledState} from '@gravity-ui/uikit';

import {TimeSelection} from '../TimeSelection';
import {filterDOMProps} from '../utils/filterDOMProps';

import {TimePanelField} from './TimePanelField';
import type {TimePanelProps} from './types';
import {DEFAULT_VIEWS, b, getTimeFormat} from './utils';

import './TimePanel.scss';

export function TimePanel(props: TimePanelProps) {
    const {
        ampm = false,
        className,
        disabled,
        fieldProps,
        isTimeUnavailable,
        maxValue,
        minValue,
        placeholderValue,
        readOnly,
        size,
        style,
        timeSteps,
        timeZone,
        views = DEFAULT_VIEWS,
    } = props;

    const [value, setValue] = useControlledState<DateTime | null>(
        props.value,
        props.defaultValue ?? null,
        props.onUpdate,
    );

    return (
        <div {...filterDOMProps(props)} className={b(null, className)} style={style}>
            <TimePanelField
                {...fieldProps}
                // The columns edit the field
                active={!disabled}
                format={getTimeFormat(views, ampm)}
                value={value}
                onUpdate={setValue}
                placeholderValue={placeholderValue}
                minValue={minValue}
                maxValue={maxValue}
                timeZone={timeZone}
                disabled={disabled}
                readOnly={readOnly}
                size={size}
            />
            <TimeSelection
                className={b('columns')}
                value={value}
                onUpdate={(next) => {
                    if (!value || !next.isSame(value)) {
                        setValue(next);
                    }
                }}
                placeholderValue={placeholderValue}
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
