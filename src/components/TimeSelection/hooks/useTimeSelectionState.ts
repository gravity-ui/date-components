import type {DateTime} from '@gravity-ui/date-utils';
import {useControlledState} from '@gravity-ui/uikit';

import {constrainValue, createPlaceholderValue} from '../../utils/dates';
import {useDefaultTimeZone} from '../../utils/useDefaultTimeZone';
import type {TimeSelectionProps, TimeSelectionView} from '../types';
import {
    applyFirstUnitValue,
    applyUnitValue,
    getColumnItems,
    getColumns,
    getSelectedItemId,
} from '../utils';
import type {TimeSelectionColumn, TimeSelectionItem} from '../utils';

const DEFAULT_VIEWS: TimeSelectionView[] = ['hours', 'minutes'];

interface TimeSelectionColumnState {
    column: TimeSelectionColumn;
    items: TimeSelectionItem[];
    selectedId: string | undefined;
}

interface TimeSelectionState {
    columns: TimeSelectionColumnState[];
    disabled: boolean;
    readOnly: boolean;
    /** Returns false when the option cannot be picked */
    selectItem: (column: TimeSelectionColumn, item: TimeSelectionItem) => boolean;
    /** The moment of the value, to tell when it changes */
    valueKey: number | undefined;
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

    const [value, setValue] = useControlledState<DateTime | null>(
        props.value,
        props.defaultValue ?? null,
        props.onUpdate as (value: DateTime | null) => void,
    );

    const inputTimeZone = useDefaultTimeZone(props.value || props.defaultValue || placeholderValue);
    const timeZone = props.timeZone || inputTimeZone;

    const displayValue = value ? value.timeZone(timeZone) : null;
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
        return {column, items, selectedId: getSelectedItemId(displayValue, column, ampm, items)};
    });

    const selectItem = (column: TimeSelectionColumn, item: TimeSelectionItem) => {
        if (disabled || readOnly || item.disabled) {
            return false;
        }
        const next = displayValue
            ? applyUnitValue(base, column, ampm, item.value, minValue, maxValue)
            : applyFirstUnitValue(placeholder, base, column, ampm, item.value, minValue, maxValue);
        if (!displayValue || !next.isSame(displayValue)) {
            setValue(next.timeZone(inputTimeZone));
        }
        return true;
    };

    return {columns, disabled, readOnly, selectItem, valueKey: displayValue?.valueOf()};
}
