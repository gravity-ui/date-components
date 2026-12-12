'use client';

import {TextInput} from '@gravity-ui/uikit';
import type {CSSProperties} from '@gravity-ui/uikit';

import {block} from '../../utils/cn';
import {HiddenInput} from '../HiddenInput/HiddenInput';

import {useDateFieldProps} from './hooks/useDateFieldProps';
import type {DateFieldProps} from './hooks/useDateFieldProps';
import {useDateFieldState} from './hooks/useDateFieldState';

import './DateField.scss';

const b = block('date-field');

// The text of the input is aligned from outside through the variable; the types of `textAlign`
// have no `var()`
const CONTROL_STYLE = {
    textAlign: 'var(--g-date-field-text-align, start)' as string,
} as CSSProperties;

export function DateField({className, ...props}: DateFieldProps) {
    const state = useDateFieldState(props);

    const {groupProps, inputProps} = useDateFieldProps(state, props);

    return (
        <div {...groupProps} className={b(null, className)} style={props.style}>
            <TextInput
                {...inputProps}
                controlProps={{
                    ...inputProps.controlProps,
                    style: {...inputProps.controlProps?.style, ...CONTROL_STYLE},
                }}
            />
            <HiddenInput
                name={props.name}
                value={state.value}
                toStringValue={(value) => value?.toISOString() ?? ''}
                onReset={(value) => {
                    state.setValue(value);
                }}
                disabled={state.disabled}
                form={props.form}
            />
        </div>
    );
}
