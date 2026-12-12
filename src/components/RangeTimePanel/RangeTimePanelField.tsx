'use client';

import React from 'react';

import {TextInput} from '@gravity-ui/uikit';

import {useDateFieldProps, useDateFieldState} from '../DateField';
import type {DateFieldProps} from '../DateField';
import {b} from '../TimePanel/utils';
import {mergeProps} from '../utils/mergeProps';

interface RangeTimePanelFieldProps extends DateFieldProps {
    active: boolean;
    onRowFocus: () => void;
    rowRef?: React.Ref<HTMLDivElement>;
}

/** A row of the range: a time field with the time at the end of its input */
export function RangeTimePanelField({
    active,
    className,
    onRowFocus,
    rowRef,
    ...props
}: RangeTimePanelFieldProps) {
    const state = useDateFieldState(props);
    const {groupProps, inputProps} = useDateFieldProps(state, props);

    return (
        <div
            {...mergeProps(groupProps, {onFocus: onRowFocus})}
            ref={rowRef}
            className={b('field', {active, range: true}, className)}
        >
            <TextInput
                {...inputProps}
                controlProps={{
                    ...inputProps.controlProps,
                    style: {...inputProps.controlProps?.style, textAlign: 'end'},
                }}
            />
        </div>
    );
}
