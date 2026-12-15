import type {DateTime} from '@gravity-ui/date-utils';

import type {TimePanelFieldProps, TimePanelProps} from '../TimePanel/types';
import type {RangeValue} from '../types';

export type RangeTimePanelPart = 'end' | 'start';

export interface RangeTimePanelProps extends Omit<
    TimePanelProps,
    'defaultValue' | 'fieldProps' | 'onUpdate' | 'placeholderValue' | 'value'
> {
    /** The part of the range the columns edit (controlled). */
    activePart?: RangeTimePanelPart;
    /**
     * The part of the range the columns edit (uncontrolled).
     * @default 'start'
     */
    defaultActivePart?: RangeTimePanelPart;
    /** The default value (uncontrolled). */
    defaultValue?: RangeValue<DateTime | null>;
    /** Props of the end time field. Its label is "To" by default. */
    endFieldProps?: TimePanelFieldProps;
    /** Handler that is called when the active part changes. */
    onActivePartUpdate?: (part: RangeTimePanelPart) => void;
    /** Handler that is called when the value changes. */
    onUpdate?: (value: RangeValue<DateTime | null>) => void;
    /**
     * The date of the parts of the range that are empty: the start gets its start of the day,
     * the end its end of the day. Defaults to today.
     */
    placeholderValue?: DateTime;
    /** Props of the start time field. Its label is "From" by default. */
    startFieldProps?: TimePanelFieldProps;
    /** The current value (controlled). */
    value?: RangeValue<DateTime | null>;
}
