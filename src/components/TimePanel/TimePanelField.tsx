'use client';

import React from 'react';

import {TextInput} from '@gravity-ui/uikit';

import {useDateFieldProps, useDateFieldState} from '../DateField';
import type {DateFieldProps} from '../DateField';
import {mergeProps} from '../utils/mergeProps';

import {b} from './utils';

interface TimePanelFieldProps extends DateFieldProps {
    active: boolean;
    onRowFocus?: () => void;
    rowRef?: React.Ref<HTMLDivElement>;
}

/** A field of a panel: a time field with the time at the end of its input */
export function TimePanelField({
    active,
    className,
    onRowFocus,
    rowRef,
    ...props
}: TimePanelFieldProps) {
    const state = useDateFieldState(props);
    const {groupProps, inputProps} = useDateFieldProps(state, props);

    return (
        <div
            {...mergeProps(groupProps, {onFocus: onRowFocus})}
            ref={rowRef}
            className={b('field', {active}, className)}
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
