import {dateTime, dateTimeParse} from '@gravity-ui/date-utils';
import type {DateTime} from '@gravity-ui/date-utils';
import {toaster} from '@gravity-ui/uikit/toaster-singleton';
import {action} from 'storybook/actions';

import preview from '#.storybook/preview';

import {block} from '../../../demo/utils/cn';
import {timeZoneControl} from '../../../demo/utils/zones';
import type {TimeSelectionView} from '../../TimeSelection';
import {RangeTimePanel} from '../RangeTimePanel';

import './RangeTimePanel.stories.scss';

const b = block('range-time-panel');

const meta = preview.meta({
    title: 'Components/RangeTimePanel',
    component: RangeTimePanel,
    tags: ['autodocs'],
    args: {
        onActivePartUpdate: action('onActivePartUpdate'),
    },
});

const VIEWS_PRESETS: Record<string, TimeSelectionView[]> = {
    'hours, minutes': ['hours', 'minutes'],
    'hours, minutes, seconds': ['hours', 'minutes', 'seconds'],
    'hours, minutes, seconds, milliseconds': ['hours', 'minutes', 'seconds', 'milliseconds'],
};

/** An arg of the `views` control is the name of a preset, mapped to the list by Storybook */
function viewsPreset(name: keyof typeof VIEWS_PRESETS) {
    return name as unknown as TimeSelectionView[];
}

function parseDate(value: unknown, timeZone?: string) {
    return typeof value === 'string' && value ? dateTimeParse(value, {timeZone}) : undefined;
}

function formatDate(value: DateTime | null) {
    return value?.format('YYYY-MM-DDTHH:mm:ss.SSSZ') ?? 'null';
}

export const Default = meta.story({
    render: (args) => {
        const timeZone = args.timeZone;
        const day = dateTime({timeZone});
        const props = {
            ...args,
            maxValue: parseDate(args.maxValue, timeZone),
            minValue: parseDate(args.minValue, timeZone),
            placeholderValue: parseDate(args.placeholderValue, timeZone),
        };
        return (
            <RangeTimePanel
                // A new time zone starts the story over
                key={timeZone}
                defaultValue={{end: day.endOf('day'), start: day.startOf('day')}}
                {...props}
            />
        );
    },
    args: {
        endFieldProps: {className: b('field'), hasClear: true, label: 'To'},
        startFieldProps: {className: b('field'), hasClear: true, label: 'From'},
        views: viewsPreset('hours, minutes, seconds'),
        onUpdate: (res) => {
            action('onUpdate')(res);
            toaster.add({
                name: 'range-time-panel-on-update-cb',
                title: 'onUpdate callback',
                theme: 'success',
                content: (
                    <div>
                        <div>start: {formatDate(res.start)}</div>
                        <div>end: {formatDate(res.end)}</div>
                    </div>
                ),
            });
        },
    },
    argTypes: {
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
    parameters: {
        controls: {exclude: ['value', 'defaultValue']},
    },
});
