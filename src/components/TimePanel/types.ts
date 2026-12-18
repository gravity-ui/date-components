import type {DateTime} from '@gravity-ui/date-utils';
import type {TextInputSize} from '@gravity-ui/uikit';

import type {DateFieldProps} from '../DateField';
import type {TimeSelectionProps, TimeSelectionView} from '../TimeSelection';
import type {DomProps, StyleProps} from '../types';

export type TimePanelFieldProps = Pick<
    DateFieldProps,
    'className' | 'endContent' | 'hasClear' | 'label' | 'placeholder' | 'startContent'
>;

export interface TimePanelProps extends DomProps, StyleProps {
    /**
     * Whether to use the 12-hour clock: the AM/PM column and the 12-hour format of the field.
     * @default false
     */
    ampm?: boolean;
    /** The default value (uncontrolled). */
    defaultValue?: DateTime | null;
    /** Whether the panel is disabled. */
    disabled?: boolean;
    /** Props of the time field. */
    fieldProps?: TimePanelFieldProps;
    /**
     * Callback that is called for each option of a column. If it returns true, then the option
     * is unavailable.
     */
    isTimeUnavailable?: TimeSelectionProps['isTimeUnavailable'];
    /** The maximum allowed date and time that a user may select. */
    maxValue?: DateTime;
    /** The minimum allowed date and time that a user may select. */
    minValue?: DateTime;
    /** Handler that is called when the value changes. */
    onUpdate?: (value: DateTime | null) => void;
    /**
     * The date and the time units that are not set yet while the value is empty.
     * Defaults to today's date at midnight.
     */
    placeholderValue?: DateTime;
    /** Whether the value is immutable. */
    readOnly?: boolean;
    /**
     * The size of the field and of the rows of the columns.
     * @default 'm'
     */
    size?: TextInputSize;
    /** Steps between the options of a column. Defaults to 1 for every unit. */
    timeSteps?: TimeSelectionProps['timeSteps'];
    /**
     * Which timezone use to show values. Example: 'default', 'system', 'Europe/Amsterdam'.
     * @default The timezone of the `value` or `defaultValue` or `placeholderValue`, 'default' otherwise.
     */
    timeZone?: string;
    /** The current value (controlled). */
    value?: DateTime | null;
    /**
     * Units to show columns for. The format of the field is built from them.
     * @default ['hours', 'minutes']
     */
    views?: TimeSelectionView[];
}
