'use client';

import React from 'react';

import {useUniqId} from '@gravity-ui/uikit';

import {DateField} from '../DateField';
import type {DateFieldProps} from '../DateField';

import {b} from './utils';

interface TimePanelFieldProps extends DateFieldProps {
    /** Outlines the field without the focus too */
    active?: boolean;
    /** The label of the other field of a range: the label takes its width too */
    labelTwin?: string;
    onRowFocus?: () => void;
    rowRef?: React.Ref<HTMLDivElement>;
}

/** A field of a panel, with the label of the panel at its start */
export function TimePanelField({
    active,
    label,
    labelTwin,
    onRowFocus,
    rowRef,
    startContent,
    ...props
}: TimePanelFieldProps) {
    const id = useUniqId();

    return (
        <div
            ref={rowRef}
            className={b('field', {active, disabled: props.disabled})}
            onFocus={onRowFocus}
        >
            <DateField
                {...props}
                id={id}
                startContent={
                    label ? (
                        <React.Fragment>
                            <label htmlFor={id} className={b('label', {size: props.size ?? 'm'})}>
                                <span className={b('label-text')}>{label}</span>
                                {labelTwin ? (
                                    <span className={b('label-text', {twin: true})} aria-hidden>
                                        {labelTwin}
                                    </span>
                                ) : null}
                            </label>
                            {startContent}
                        </React.Fragment>
                    ) : (
                        startContent
                    )
                }
            />
        </div>
    );
}
