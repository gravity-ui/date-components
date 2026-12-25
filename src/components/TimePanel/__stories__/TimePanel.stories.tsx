import {dateTimeParse} from '@gravity-ui/date-utils';
import {toaster} from '@gravity-ui/uikit/toaster-singleton';
import {action} from 'storybook/actions';

import preview from '#.storybook/preview';

import {timeZoneControl} from '../../../demo/utils/zones';
import type {TimeSelectionView} from '../../TimeSelection';
import {TimePanel} from '../TimePanel';

const meta = preview.meta({
    title: 'Components/TimePanel',
    component: TimePanel,
    tags: ['autodocs'],
});

const VIEWS_PRESETS: Record<string, TimeSelectionView[]> = {
    hours: ['hours'],
    'hours, minutes': ['hours', 'minutes'],
    'hours, minutes, seconds': ['hours', 'minutes', 'seconds'],
    'hours, minutes, seconds, milliseconds': ['hours', 'minutes', 'seconds', 'milliseconds'],
    'minutes, seconds': ['minutes', 'seconds'],
};

/** An arg of the `views` control is the name of a preset, mapped to the list by Storybook */
function viewsPreset(name: keyof typeof VIEWS_PRESETS) {
    return name as unknown as TimeSelectionView[];
}

function parseDate(value: unknown, timeZone?: string) {
    return typeof value === 'string' && value ? dateTimeParse(value, {timeZone}) : undefined;
}

export const Default = meta.story({
    render: (args) => {
        const timeZone = args.timeZone;
        // A text that is not a date (yet) is an empty value: undefined would make the component
        // uncontrolled
        const value =
            args.value === undefined ? undefined : (parseDate(args.value, timeZone) ?? null);
        const props = {
            ...args,
            defaultValue: parseDate(args.defaultValue, timeZone),
            maxValue: parseDate(args.maxValue, timeZone),
            minValue: parseDate(args.minValue, timeZone),
            placeholderValue: parseDate(args.placeholderValue, timeZone),
            value,
        };
        // Setting or resetting the value control switches the mode, which takes a new component
        return <TimePanel key={value === undefined ? 'uncontrolled' : 'controlled'} {...props} />;
    },
    args: {
        views: viewsPreset('hours, minutes, seconds'),
        onUpdate: (res) => {
            action('onUpdate')(res);
            toaster.add({
                name: 'time-panel-on-update-cb',
                title: 'onUpdate callback',
                theme: 'success',
                content: <div>date: {res?.format('YYYY-MM-DDTHH:mm:ss.SSSZ') ?? 'null'}</div>,
            });
        },
    },
    argTypes: {
        value: {control: {type: 'text'}},
        defaultValue: {control: {type: 'text'}},
        placeholderValue: {control: {type: 'text'}},
        minValue: {control: {type: 'text'}},
        maxValue: {control: {type: 'text'}},
        views: {
            options: Object.keys(VIEWS_PRESETS),
            mapping: VIEWS_PRESETS,
            control: {type: 'radio'},
        },
        size: {
            options: ['s', 'm', 'l', 'xl'],
            control: {type: 'radio'},
        },
        timeZone: timeZoneControl,
    },
});

export const TwelveHour = Default.extend({
    args: {
        ampm: true,
        views: viewsPreset('hours, minutes'),
    },
});

export const WithMilliseconds = Default.extend({
    args: {
        views: viewsPreset('hours, minutes, seconds, milliseconds'),
    },
});
