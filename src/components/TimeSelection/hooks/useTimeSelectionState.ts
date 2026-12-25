import React from 'react';

import type {DateTime} from '@gravity-ui/date-utils';
import {useControlledState} from '@gravity-ui/uikit';

import {constrainValue, createPlaceholderValue} from '../../utils/dates';
import {useDefaultTimeZone} from '../../utils/useDefaultTimeZone';
import type {TimeSelectionProps, TimeSelectionUpdateSource, TimeSelectionView} from '../types';
import {
    applyFirstUnitValue,
    applyUnitValue,
    getColumnItems,
    getColumns,
    getItemLabel,
    getNearestItemId,
    getSelectedItemId,
    getUnitValue,
} from '../utils';
import type {TimeSelectionColumn, TimeSelectionItem} from '../utils';

const DEFAULT_VIEWS: TimeSelectionView[] = ['hours', 'minutes'];

interface PendingUpdate {
    column: TimeSelectionColumn;
    /** The moment of the value the pick was made on: another value from the outside drops the pick */
    from: number | undefined;
    value: DateTime;
}

interface TimeSelectionColumnState {
    /** The option the column rests on: the selected one, the nearest available one without it */
    centeredId: string | undefined;
    column: TimeSelectionColumn;
    items: TimeSelectionItem[];
    selectedId: string | undefined;
    /** The unit of the value, even when it does not fit the step */
    valueNow: number | undefined;
    valueText: string | undefined;
}

interface TimeSelectionState {
    columns: TimeSelectionColumnState[];
    /** Reports the pick of the keys: they pick on every press, also while a key is held */
    commit: () => void;
    disabled: boolean;
    readOnly: boolean;
    /** Returns false when the option cannot be picked */
    selectItem: (
        column: TimeSelectionColumn,
        item: TimeSelectionItem,
        source: TimeSelectionUpdateSource,
    ) => boolean;
}

type TimeSelectionStateOptions = Pick<
    TimeSelectionProps,
    | 'ampm'
    | 'defaultValue'
    | 'disabled'
    | 'isTimeUnavailable'
    | 'maxValue'
    | 'minValue'
    | 'onUpdate'
    | 'placeholderValue'
    | 'readOnly'
    | 'skipUnavailable'
    | 'timeSteps'
    | 'timeZone'
    | 'value'
    | 'views'
>;

export function useTimeSelectionState(props: TimeSelectionStateOptions): TimeSelectionState {
    const {
        ampm = false,
        disabled = false,
        isTimeUnavailable,
        placeholderValue,
        readOnly = false,
        skipUnavailable = false,
        timeSteps,
        views = DEFAULT_VIEWS,
    } = props;

    const [value, setValue] = useControlledState<
        DateTime | null,
        DateTime,
        [TimeSelectionColumn, TimeSelectionUpdateSource]
    >(props.value, props.defaultValue ?? null, props.onUpdate);
    // The pick of a key is shown at once and reported when the key is released
    const [pending, setPending] = React.useState<PendingUpdate | null>(null);

    const inputTimeZone = useDefaultTimeZone(props.value || props.defaultValue || placeholderValue);
    const timeZone = props.timeZone || inputTimeZone;

    const current = pending ? pending.value : value;
    const displayValue = current ? current.timeZone(timeZone) : null;
    const maxValue = props.maxValue?.timeZone(timeZone);
    const minValue = props.minValue?.timeZone(timeZone);
    const placeholder = createPlaceholderValue({placeholderValue, timeZone}).timeZone(timeZone);
    // The options are counted from the placeholder kept within the range: otherwise they
    // would be counted from a moment that cannot be picked
    const base = displayValue ?? constrainValue(placeholder, minValue, maxValue).timeZone(timeZone);

    const columns = getColumns(views, ampm).map((column): TimeSelectionColumnState => {
        const items = getColumnItems({
            ampm,
            base,
            column,
            disabled,
            isTimeUnavailable,
            maxValue,
            minValue,
            skipUnavailable,
            step: column === 'meridiem' ? undefined : timeSteps?.[column],
        });
        const selectedId = getSelectedItemId(displayValue, column, ampm, items);
        const valueNow = displayValue ? getUnitValue(displayValue, column, ampm) : undefined;
        return {
            centeredId: selectedId ?? getNearestItemId(base, column, ampm, items),
            column,
            items,
            selectedId,
            valueNow,
            valueText: valueNow === undefined ? undefined : getItemLabel(column, ampm, valueNow),
        };
    });

    const pendingColumn = columns.find(({column}) => column === pending?.column);
    const pendingItem = pendingColumn?.items.find(({id}) => id === pendingColumn.selectedId);
    // The props can change while a key is held: a pick on another value, or of an option that can
    // no longer be picked, is dropped
    if (
        pending &&
        (readOnly || !pendingItem || pendingItem.disabled || pending.from !== value?.valueOf())
    ) {
        setPending(null);
    }

    const pickItem = (
        column: TimeSelectionColumn,
        item: TimeSelectionItem,
        source: TimeSelectionUpdateSource,
        held: boolean,
    ) => {
        if (disabled || readOnly || item.disabled) {
            return false;
        }
        const next = (
            displayValue
                ? applyUnitValue(base, column, ampm, item.value, minValue, maxValue)
                : applyFirstUnitValue(
                      placeholder,
                      base,
                      column,
                      ampm,
                      item.value,
                      minValue,
                      maxValue,
                  )
        ).timeZone(inputTimeZone);
        // A pick that keeps the value is not reported
        if (next.valueOf() === value?.valueOf()) {
            setPending(null);
        } else if (held) {
            setPending({column, from: value?.valueOf(), value: next});
        } else {
            setPending(null);
            setValue(next, column, source);
        }
        return true;
    };

    const selectItem = (
        column: TimeSelectionColumn,
        item: TimeSelectionItem,
        source: TimeSelectionUpdateSource,
    ) => pickItem(column, item, source, source === 'keyboard');

    // Picks the option again, so that the value is kept within the current range
    const commit = () => {
        if (pending && pendingItem) {
            pickItem(pending.column, pendingItem, 'keyboard', false);
        }
    };

    return {columns, commit, disabled, readOnly, selectItem};
}
