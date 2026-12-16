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
    disabled: boolean;
    readOnly: boolean;
    /** Returns false when the option cannot be picked */
    selectItem: (
        column: TimeSelectionColumn,
        item: TimeSelectionItem,
        source: TimeSelectionUpdateSource,
    ) => boolean;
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

    const [value, setValue] = useControlledState<
        DateTime | null,
        DateTime,
        [TimeSelectionColumn, TimeSelectionUpdateSource]
    >(props.value, props.defaultValue ?? null, props.onUpdate);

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

    const selectItem = (
        column: TimeSelectionColumn,
        item: TimeSelectionItem,
        source: TimeSelectionUpdateSource,
    ) => {
        if (disabled || readOnly || item.disabled) {
            return false;
        }
        const next = displayValue
            ? applyUnitValue(base, column, ampm, item.value, minValue, maxValue)
            : applyFirstUnitValue(placeholder, base, column, ampm, item.value, minValue, maxValue);
        setValue(next.timeZone(inputTimeZone), column, source);
        return true;
    };

    return {columns, disabled, readOnly, selectItem, valueKey: displayValue?.valueOf()};
}
