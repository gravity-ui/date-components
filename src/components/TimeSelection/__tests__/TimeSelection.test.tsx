import React from 'react';

import {dateTime} from '@gravity-ui/date-utils';
import type {DateTime} from '@gravity-ui/date-utils';
import {ThemeProvider} from '@gravity-ui/uikit';
import {afterEach, describe, expect, it, test, vi} from 'vitest';
import {server, userEvent} from 'vitest/browser';
import type {Locator} from 'vitest/browser';

import {render} from '#test-utils/utils';

import {TimeSelection} from '../TimeSelection';
import type {TimeSelectionProps, TimeSelectionView} from '../types';

type Scope = {getByRole: Locator['getByRole']};
type Mock = ReturnType<typeof vi.fn>;

const FORMAT = 'YYYY-MM-DDTHH:mm:ss';
const MS_FORMAT = `${FORMAT}.SSS`;

function time(input: string) {
    return dateTime({input: `${input}Z`, timeZone: 'UTC'});
}

const value = time('2024-01-15T10:30:45');

function column(scope: Scope, name: string) {
    return scope.getByRole('listbox', {name, exact: true});
}

function option(scope: Scope, columnName: string, name: string) {
    return column(scope, columnName).getByRole('option', {name, exact: true});
}

function optionLabels(scope: Scope, columnName: string) {
    return column(scope, columnName)
        .getByRole('option')
        .elements()
        .map((element) => element.textContent);
}

function columnLabels(scope: Scope) {
    return scope
        .getByRole('listbox')
        .elements()
        .map((element) => element.getAttribute('aria-label'));
}

function selectedLabels(scope: Scope) {
    return scope
        .getByRole('option')
        .elements()
        .filter((element) => element.getAttribute('aria-selected') === 'true')
        .map((element) => element.textContent);
}

function allDisabled(scope: Scope) {
    return scope
        .getByRole('option')
        .elements()
        .every((element) => element.getAttribute('aria-disabled') === 'true');
}

function isDisabled(scope: Scope, columnName: string, name: string) {
    return option(scope, columnName, name).element().getAttribute('aria-disabled') === 'true';
}

/** The column and the option that hold DOM focus, like `Hours 10` */
function focused() {
    const element = document.activeElement;
    const list = element?.closest('[role="listbox"]');
    return list ? `${list.getAttribute('aria-label')} ${element?.textContent}` : null;
}

function lastValue(onUpdate: Mock, format = FORMAT) {
    return (onUpdate.mock.lastCall?.[0] as DateTime).format(format);
}

/** The distance from the row to the top and to the bottom edge of the visible part of its column */
function getRowGaps(scope: Scope, columnName: string, name: string) {
    const container = column(scope, columnName).element();
    const containerRect = container.getBoundingClientRect();
    const rowRect = option(scope, columnName, name).element().getBoundingClientRect();
    return {
        bottom: containerRect.bottom - rowRect.bottom,
        maxScrollTop: container.scrollHeight - container.clientHeight,
        scrollTop: container.scrollTop,
        top: rowRect.top - containerRect.top,
    };
}

function isCentered(scope: Scope, columnName: string, name: string) {
    const gaps = getRowGaps(scope, columnName, name);
    return Math.abs(gaps.top - gaps.bottom) <= 1;
}

function Controlled(props: TimeSelectionProps) {
    const [current, setCurrent] = React.useState(props.value ?? null);
    return (
        <TimeSelection
            {...props}
            value={current}
            onUpdate={(next, view) => {
                setCurrent(next);
                props.onUpdate?.(next, view);
            }}
        />
    );
}

describe('TimeSelection', () => {
    describe('columns', () => {
        it.each<[TimeSelectionView[] | undefined, boolean, string[]]>([
            [undefined, false, ['Hours', 'Minutes']],
            [
                ['milliseconds', 'seconds', 'hours', 'minutes'],
                true,
                ['Hours', 'Minutes', 'Seconds', 'Milliseconds', 'AM/PM'],
            ],
            [['seconds'], false, ['Seconds']],
        ])(
            'renders the columns of views %j with ampm %s in a fixed order',
            async (views, ampm, labels) => {
                const screen = await render(
                    <TimeSelection
                        aria-label="Time"
                        value={value}
                        views={views}
                        ampm={ampm}
                        timeSteps={{milliseconds: 100}}
                    />,
                );

                await expect.element(screen.getByRole('group', {name: 'Time'})).toBeInTheDocument();
                expect(columnLabels(screen)).toEqual(labels);
            },
        );

        it.each([
            ['2024-01-15T15:30:00', ['03', '30', 'PM']],
            ['2024-01-15T00:05:00', ['12', '05', 'AM']],
            ['2024-01-15T12:05:00', ['12', '05', 'PM']],
        ])('shows %s on the 12-hour clock with ampm', async (input, selected) => {
            const screen = await render(<TimeSelection value={time(input)} ampm />);

            expect(optionLabels(screen, 'Hours').join(' ')).toBe(
                '12 01 02 03 04 05 06 07 08 09 10 11',
            );
            expect(optionLabels(screen, 'AM/PM')).toEqual(['AM', 'PM']);
            expect(selectedLabels(screen)).toEqual(selected);
        });

        it('changes the hour and the half of the day separately with ampm', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <Controlled value={time('2024-01-15T15:30:00')} ampm onUpdate={onUpdate} />,
            );

            await option(screen, 'Hours', '12').click();
            expect(lastValue(onUpdate)).toBe('2024-01-15T12:30:00');

            await option(screen, 'Hours', '05').click();
            expect(lastValue(onUpdate)).toBe('2024-01-15T17:30:00');

            await option(screen, 'AM/PM', 'AM').click();
            expect(lastValue(onUpdate)).toBe('2024-01-15T05:30:00');
            expect(onUpdate).toHaveBeenLastCalledWith(expect.anything(), 'meridiem');
        });
    });

    describe('steps', () => {
        it('renders the options of a column by its step', async () => {
            const screen = await render(
                <TimeSelection
                    value={time('2024-01-15T10:20:00')}
                    views={['hours', 'minutes', 'seconds']}
                    timeSteps={{hours: 0, minutes: 15}}
                />,
            );

            // An invalid step falls back to 1
            expect(optionLabels(screen, 'Hours')).toHaveLength(24);
            expect(optionLabels(screen, 'Minutes')).toEqual(['00', '15', '30', '45']);
            expect(optionLabels(screen, 'Seconds')).toHaveLength(60);
            // The minute of the value does not fit the step, so nothing is selected in its column
            expect(selectedLabels(screen)).toEqual(['10', '00']);
        });
    });

    describe('selection', () => {
        it('changes only the unit of the clicked option and reports its view', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <TimeSelection
                    value={value}
                    views={['hours', 'minutes', 'seconds']}
                    onUpdate={onUpdate}
                />,
            );

            // The option that is already selected is reported too
            await option(screen, 'Hours', '10').click();
            expect(lastValue(onUpdate)).toBe('2024-01-15T10:30:45');

            await option(screen, 'Hours', '14').click();
            expect(lastValue(onUpdate)).toBe('2024-01-15T14:30:45');

            await option(screen, 'Minutes', '05').click();
            expect(lastValue(onUpdate)).toBe('2024-01-15T10:05:45');

            await option(screen, 'Seconds', '00').click();
            expect(lastValue(onUpdate)).toBe('2024-01-15T10:30:00');
            expect(onUpdate.mock.calls.map(([, view]) => view)).toEqual([
                'hours',
                'hours',
                'minutes',
                'seconds',
            ]);
        });

        it('shows three-digit milliseconds and keeps them when another unit is picked', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <Controlled
                    value={time('2024-01-15T10:30:45.250')}
                    views={['hours', 'minutes', 'seconds', 'milliseconds']}
                    timeSteps={{milliseconds: 50}}
                    onUpdate={onUpdate}
                />,
            );

            const milliseconds = optionLabels(screen, 'Milliseconds');
            expect(milliseconds).toHaveLength(20);
            expect(milliseconds.slice(0, 3)).toEqual(['000', '050', '100']);
            expect(milliseconds[19]).toBe('950');
            await expect
                .poll(() => selectedLabels(column(screen, 'Milliseconds')))
                .toEqual(['250']);

            await option(screen, 'Milliseconds', '700').click();
            expect(lastValue(onUpdate, MS_FORMAT)).toBe('2024-01-15T10:30:45.700');

            await option(screen, 'Hours', '08').click();
            expect(lastValue(onUpdate, MS_FORMAT)).toBe('2024-01-15T08:30:45.700');
        });

        it('works uncontrolled with defaultValue', async () => {
            const onUpdate = vi.fn();
            const screen = await render(<TimeSelection defaultValue={value} onUpdate={onUpdate} />);

            await option(screen, 'Hours', '14').click();
            await expect.poll(() => selectedLabels(column(screen, 'Hours'))).toEqual(['14']);

            await option(screen, 'Minutes', '05').click();
            expect(lastValue(onUpdate)).toBe('2024-01-15T14:05:45');
        });

        it('selects nothing while the value is null and starts from the placeholder', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <Controlled
                    value={null}
                    placeholderValue={time('2024-03-10T08:15:20')}
                    onUpdate={onUpdate}
                />,
            );
            expect(selectedLabels(screen)).toEqual([]);

            await option(screen, 'Hours', '09').click();
            expect(onUpdate).toHaveBeenCalledTimes(1);
            expect(lastValue(onUpdate)).toBe('2024-03-10T09:15:20');
            // The next column is entered at the unit the placeholder has just filled
            await expect.poll(focused).toBe('Minutes 15');
        });

        it('uses today at midnight when there is neither a value nor a placeholder', async () => {
            const onUpdate = vi.fn();
            const screen = await render(<TimeSelection timeZone="UTC" onUpdate={onUpdate} />);
            const today = dateTime({timeZone: 'UTC'}).format('YYYY-MM-DD');

            await option(screen, 'Hours', '07').click();
            const next = onUpdate.mock.calls[0][0] as DateTime;
            expect(next.timeZone('UTC').format(FORMAT)).toBe(`${today}T07:00:00`);
        });

        it('shows the value and the range in the given time zone and keeps the time zone of the value', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <TimeSelection
                    value={value}
                    timeZone="Asia/Tokyo"
                    minValue={time('2024-01-15T09:00:00')}
                    onUpdate={onUpdate}
                />,
            );

            // 10:30 UTC is 19:30 in Tokyo, 09:00 UTC is 18:00
            await expect.poll(() => selectedLabels(column(screen, 'Hours'))).toEqual(['19']);
            expect(isDisabled(screen, 'Hours', '17')).toBe(true);
            expect(isDisabled(screen, 'Hours', '18')).toBe(false);

            await option(screen, 'Hours', '20').click();
            const next = onUpdate.mock.calls[0][0] as DateTime;
            expect(next.timeZone()).toBe('UTC');
            expect(next.format(FORMAT)).toBe('2024-01-15T11:30:45');
        });
    });

    describe('keyboard', () => {
        it('selects the active option with Enter and moves focus to the next column', async () => {
            const onUpdate = vi.fn();
            const onFocusViewUpdate = vi.fn();
            await render(
                <Controlled
                    value={value}
                    defaultFocusView="hours"
                    onUpdate={onUpdate}
                    onFocusViewUpdate={onFocusViewUpdate}
                />,
            );
            await expect.poll(focused).toBe('Hours 10');

            await userEvent.keyboard('{ArrowDown}{ArrowDown}');
            expect(onUpdate).not.toHaveBeenCalled();

            await userEvent.keyboard('{Enter}');
            expect(onUpdate).toHaveBeenCalledTimes(1);
            expect(lastValue(onUpdate)).toBe('2024-01-15T12:30:45');
            await expect.poll(focused).toBe('Minutes 30');
            expect(onFocusViewUpdate).toHaveBeenCalledTimes(1);
            expect(onFocusViewUpdate).toHaveBeenLastCalledWith('minutes');

            // The last column keeps focus
            await userEvent.keyboard('{ArrowDown}{Enter}');
            expect(lastValue(onUpdate)).toBe('2024-01-15T12:31:45');
            await expect.poll(focused).toBe('Minutes 31');
            expect(onFocusViewUpdate).toHaveBeenCalledTimes(1);
        });

        it('does not pick in the next column while Enter is held', async () => {
            const onUpdate = vi.fn();
            await render(
                <Controlled
                    value={time('2024-01-15T10:20:00')}
                    timeSteps={{minutes: 15}}
                    defaultFocusView="hours"
                    onUpdate={onUpdate}
                />,
            );
            await expect.poll(focused).toBe('Hours 10');

            // Nothing is selected in minutes, so focus lands on the first option there
            await userEvent.keyboard('{Enter>3}{/Enter}');

            // Only the first press picks: the hour
            expect(onUpdate).toHaveBeenCalledTimes(1);
            expect(onUpdate).toHaveBeenLastCalledWith(expect.anything(), 'hours');
            await expect.poll(focused).toBe('Minutes 00');
        });

        it('moves focus to the next column after a click, without the keyboard cursor', async () => {
            const onFocusViewUpdate = vi.fn();
            const screen = await render(
                <Controlled
                    value={value}
                    views={['hours', 'minutes', 'seconds']}
                    onFocusViewUpdate={onFocusViewUpdate}
                />,
            );
            const background = (columnName: string, name: string) =>
                getComputedStyle(option(screen, columnName, name).element()).backgroundColor;
            const selectedColor = background('Minutes', '30');

            await option(screen, 'Hours', '08').click();
            await expect.poll(focused).toBe('Minutes 30');
            expect(background('Minutes', '30')).toBe(selectedColor);
            expect(onFocusViewUpdate.mock.calls.map(([view]) => view)).toEqual([
                'hours',
                'minutes',
            ]);

            // The keys go on from the option that got focus, and a pick with them shows the cursor
            await userEvent.keyboard('{Enter}');
            await expect.poll(focused).toBe('Seconds 45');
            await expect.poll(() => background('Seconds', '45')).not.toBe(selectedColor);
        });

        it('moves between the columns with left and right arrows without wrapping', async () => {
            const onUpdate = vi.fn();
            const onFocusViewUpdate = vi.fn();
            await render(
                <TimeSelection
                    value={value}
                    ampm
                    defaultFocusView="hours"
                    onUpdate={onUpdate}
                    onFocusViewUpdate={onFocusViewUpdate}
                />,
            );
            await expect.poll(focused).toBe('Hours 10');

            await userEvent.keyboard('{ArrowLeft}');
            await expect.poll(focused).toBe('Hours 10');

            await userEvent.keyboard('{ArrowDown}{ArrowRight}');
            await expect.poll(focused).toBe('Minutes 30');
            expect(onFocusViewUpdate).toHaveBeenLastCalledWith('minutes');

            // The AM/PM column takes focus but is not a view
            await userEvent.keyboard('{ArrowRight}');
            await expect.poll(focused).toBe('AM/PM AM');
            expect(onFocusViewUpdate).toHaveBeenCalledTimes(1);

            await userEvent.keyboard('{ArrowRight}');
            await expect.poll(focused).toBe('AM/PM AM');

            // Hours are entered at the selected option, not at the one left active
            await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
            await expect.poll(focused).toBe('Hours 10');
            expect(onFocusViewUpdate.mock.calls.map(([view]) => view)).toEqual([
                'minutes',
                'hours',
            ]);
            expect(onUpdate).not.toHaveBeenCalled();
        });

        it('enters a column at the selected option, not at the one under the pointer', async () => {
            const screen = await render(<TimeSelection value={value} defaultFocusView="hours" />);
            await expect.poll(focused).toBe('Hours 10');

            // The pointer over a column without focus does not move its active option
            await userEvent.hover(option(screen, 'Minutes', '33'));
            await userEvent.hover(option(screen, 'Hours', '10'));
            await userEvent.keyboard('{ArrowDown}{Tab}');
            await expect.poll(focused).toBe('Minutes 30');
        });

        it('swaps left and right arrows in RTL', async () => {
            await render(<TimeSelection value={value} defaultFocusView="hours" />, {
                wrapper: ({children}) => <ThemeProvider direction="rtl">{children}</ThemeProvider>,
            });
            await expect.poll(focused).toBe('Hours 10');

            await userEvent.keyboard('{ArrowRight}');
            await expect.poll(focused).toBe('Hours 10');
            await userEvent.keyboard('{ArrowLeft}');
            await expect.poll(focused).toBe('Minutes 30');
        });
    });

    describe('focus', () => {
        it('does not take focus without focusedView and defaultFocusView', async () => {
            const onFocus = vi.fn();
            const onFocusViewUpdate = vi.fn();
            const screen = await render(
                <TimeSelection
                    value={value}
                    onFocus={onFocus}
                    onFocusViewUpdate={onFocusViewUpdate}
                />,
            );
            await expect.element(column(screen, 'Hours')).toBeInTheDocument();

            expect(document.activeElement).toBe(document.body);
            expect(onFocus).not.toHaveBeenCalled();
            expect(onFocusViewUpdate).not.toHaveBeenCalled();
        });

        it('takes focus into the column of defaultFocusView on mount and reports when it leaves', async () => {
            const onBlur = vi.fn();
            const onFocus = vi.fn();
            const onFocusViewUpdate = vi.fn();
            const screen = await render(
                <div>
                    <TimeSelection
                        value={value}
                        defaultFocusView="minutes"
                        onBlur={onBlur}
                        onFocus={onFocus}
                        onFocusViewUpdate={onFocusViewUpdate}
                    />
                    <button type="button">After</button>
                </div>,
            );

            await expect.poll(focused).toBe('Minutes 30');
            expect(onFocus).toHaveBeenCalledTimes(1);
            // The consumer asked for this view itself
            expect(onFocusViewUpdate).not.toHaveBeenCalled();

            await userEvent.keyboard('{ArrowLeft}');
            await expect.poll(focused).toBe('Hours 10');
            expect(onBlur).not.toHaveBeenCalled();

            await screen.getByRole('button', {name: 'After'}).click();
            expect(onBlur).toHaveBeenCalledTimes(1);
        });

        it('moves focus when focusedView changes', async () => {
            const onFocusViewUpdate = vi.fn();
            const props = {
                onFocusViewUpdate,
                value,
                views: ['hours', 'minutes', 'seconds'] as TimeSelectionView[],
            };
            const screen = await render(<TimeSelection {...props} focusedView="hours" />);
            await expect.poll(focused).toBe('Hours 10');

            await screen.rerender(<TimeSelection {...props} focusedView="seconds" />);
            await expect.poll(focused).toBe('Seconds 45');
            expect(onFocusViewUpdate).not.toHaveBeenCalled();
        });
    });

    describe('availability', () => {
        it('disables the options whose whole interval is out of minValue and maxValue', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <TimeSelection
                    value={time('2024-01-15T10:30:00')}
                    minValue={time('2024-01-15T10:20:30')}
                    maxValue={time('2024-01-15T18:00:00')}
                    onUpdate={onUpdate}
                />,
            );

            expect(isDisabled(screen, 'Hours', '09')).toBe(true);
            // A part of the hour is still in range
            expect(isDisabled(screen, 'Hours', '10')).toBe(false);
            expect(isDisabled(screen, 'Hours', '18')).toBe(false);
            expect(isDisabled(screen, 'Hours', '19')).toBe(true);

            expect(isDisabled(screen, 'Minutes', '19')).toBe(true);
            // A part of the minute is still in range
            expect(isDisabled(screen, 'Minutes', '20')).toBe(false);
            expect(isDisabled(screen, 'Minutes', '59')).toBe(false);

            await option(screen, 'Hours', '09').click({force: true});
            expect(onUpdate).not.toHaveBeenCalled();
        });

        it('disables every option when the date is out of range', async () => {
            const screen = await render(
                <TimeSelection
                    value={time('2024-01-15T10:30:00')}
                    minValue={time('2024-01-16T00:00:00')}
                />,
            );

            expect(allDisabled(screen)).toBe(true);
        });

        it.each<[string, Partial<TimeSelectionProps>]>([
            ['out of range', {maxValue: time('2024-01-15T11:00:00')}],
            [
                'rejected for the hour it gives',
                {isTimeUnavailable: (date, view) => view === 'hours' && date.hour() === 22},
            ],
        ])('disables a half of the day %s', async (_reason, props) => {
            const screen = await render(
                <TimeSelection value={time('2024-01-15T10:30:00')} ampm {...props} />,
            );

            expect(isDisabled(screen, 'AM/PM', 'AM')).toBe(false);
            expect(isDisabled(screen, 'AM/PM', 'PM')).toBe(true);
        });

        it('keeps the picked value within minValue and maxValue', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <Controlled
                    value={time('2024-01-15T12:10:00')}
                    minValue={time('2024-01-15T10:20:00')}
                    maxValue={time('2024-01-15T18:05:00')}
                    onUpdate={onUpdate}
                />,
            );

            await option(screen, 'Hours', '10').click();
            expect(lastValue(onUpdate)).toBe('2024-01-15T10:20:00');
            // Focus goes to the minute the pick has selected, not to the one selected before it
            await expect.poll(() => selectedLabels(column(screen, 'Minutes'))).toEqual(['20']);
            await expect.poll(focused).toBe('Minutes 20');

            await option(screen, 'Hours', '18').click();
            expect(lastValue(onUpdate)).toBe('2024-01-15T18:05:00');
        });

        it('keeps the placeholder within minValue and maxValue while the value is null', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <TimeSelection
                    value={null}
                    placeholderValue={time('2024-03-10T00:00:00')}
                    minValue={time('2024-03-10T15:20:37.123')}
                    onUpdate={onUpdate}
                />,
            );

            // The options are counted from 15:20, not from the midnight that cannot be picked
            expect(isDisabled(screen, 'Hours', '14')).toBe(true);
            expect(isDisabled(screen, 'Minutes', '19')).toBe(true);
            expect(isDisabled(screen, 'Minutes', '20')).toBe(false);

            // 18:00 is in range, so nothing comes from the bound
            await option(screen, 'Hours', '18').click();
            expect(lastValue(onUpdate, MS_FORMAT)).toBe('2024-03-10T18:00:00.000');

            // 00:45 is not: the hour comes from the bound, the units below the minute do not
            await option(screen, 'Minutes', '45').click();
            expect(lastValue(onUpdate, MS_FORMAT)).toBe('2024-03-10T15:45:00.000');
        });

        it('disables the options isTimeUnavailable rejects', async () => {
            const isTimeUnavailable = vi.fn(
                (date: DateTime, view: TimeSelectionView) =>
                    (view === 'hours' && date.hour() === 13) ||
                    (view === 'minutes' && date.minute() % 2 === 1),
            );
            const screen = await render(
                <TimeSelection value={value} isTimeUnavailable={isTimeUnavailable} />,
            );

            expect(isDisabled(screen, 'Hours', '13')).toBe(true);
            expect(isDisabled(screen, 'Hours', '12')).toBe(false);
            expect(isDisabled(screen, 'Minutes', '31')).toBe(true);
            expect(isDisabled(screen, 'Minutes', '32')).toBe(false);

            // The callback gets the value with the unit of the option put into it
            const hourCall = isTimeUnavailable.mock.calls.find(
                ([date, view]) => view === 'hours' && date.hour() === 13,
            );
            expect(hourCall?.[0].format(FORMAT)).toBe('2024-01-15T13:30:45');
        });
    });

    describe('skipUnavailable', () => {
        const MINUTES = [0, 10, 25, 40];
        const isTimeUnavailable = (date: DateTime, view: TimeSelectionView) =>
            view === 'minutes' && !MINUTES.includes(date.minute());

        it('leaves out the options out of range or rejected by isTimeUnavailable', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <Controlled
                    value={time('2024-01-15T10:30:00')}
                    minValue={time('2024-01-15T09:15:00')}
                    maxValue={time('2024-01-15T12:00:00')}
                    isTimeUnavailable={isTimeUnavailable}
                    skipUnavailable
                    onUpdate={onUpdate}
                />,
            );

            expect(optionLabels(screen, 'Hours')).toEqual(['09', '10', '11', '12']);
            expect(optionLabels(screen, 'Minutes')).toEqual(['00', '10', '25', '40']);
            // The minute of the value is left out, so nothing is selected in its column
            expect(selectedLabels(screen)).toEqual(['10']);

            await option(screen, 'Minutes', '40').click();
            expect(lastValue(onUpdate)).toBe('2024-01-15T10:40:00');
        });

        it('moves focus into a column whose options have changed with the pick', async () => {
            const screen = await render(
                <Controlled
                    value={time('2024-01-15T11:30:00')}
                    maxValue={time('2024-01-15T12:00:00')}
                    skipUnavailable
                />,
            );
            expect(optionLabels(screen, 'Minutes')).toHaveLength(60);

            // 12:30 is out of range: the value becomes 12:00, and only that minute is left
            await option(screen, 'Hours', '12').click();
            await expect.poll(() => optionLabels(screen, 'Minutes')).toEqual(['00']);
            await expect.poll(focused).toBe('Minutes 00');
            expect(selectedLabels(screen)).toEqual(['12', '00']);
        });

        it('still leaves them out when the component is disabled', async () => {
            const screen = await render(
                <TimeSelection
                    value={time('2024-01-15T10:25:00')}
                    isTimeUnavailable={isTimeUnavailable}
                    skipUnavailable
                    disabled
                />,
            );

            expect(optionLabels(screen, 'Minutes')).toEqual(['00', '10', '25', '40']);
            expect(allDisabled(screen)).toBe(true);
        });
    });

    describe('readOnly and disabled', () => {
        it('keeps the options navigable but not selectable when readOnly', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <TimeSelection
                    value={value}
                    readOnly
                    defaultFocusView="hours"
                    onUpdate={onUpdate}
                />,
            );
            await expect.poll(focused).toBe('Hours 10');
            await expect.element(column(screen, 'Hours')).toHaveAttribute('aria-readonly', 'true');
            expect(isDisabled(screen, 'Hours', '11')).toBe(false);

            await userEvent.keyboard('{ArrowDown}');
            await expect.poll(focused).toBe('Hours 11');
            await userEvent.keyboard('{Enter}');
            await option(screen, 'Hours', '14').click();

            expect(onUpdate).not.toHaveBeenCalled();
            await expect.poll(() => selectedLabels(column(screen, 'Hours'))).toEqual(['10']);
            // No selection happened, so focus did not go to the next column
            await expect.poll(focused).toBe('Hours 14');
        });

        it('makes every option unavailable when disabled', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <TimeSelection
                    aria-label="Time"
                    value={value}
                    disabled
                    defaultFocusView="hours"
                    onUpdate={onUpdate}
                />,
            );

            await expect
                .element(screen.getByRole('group', {name: 'Time'}))
                .toHaveAttribute('aria-disabled', 'true');
            expect(allDisabled(screen)).toBe(true);
            expect(document.activeElement).toBe(document.body);

            await option(screen, 'Hours', '14').click({force: true});
            expect(onUpdate).not.toHaveBeenCalled();
        });
    });

    describe('scroll', () => {
        const middle = time('2024-01-15T10:30:00');

        /** The positions written to a column (to any element without one): a frame of a scroll each */
        function spyOnScroll() {
            const scrollTo = vi.spyOn(Element.prototype, 'scrollTo');
            return (element?: Element) =>
                scrollTo.mock.calls
                    .filter((_call, index) => !element || scrollTo.mock.contexts[index] === element)
                    .map(([options]) => (options as ScrollToOptions).top);
        }

        /** Whether a scroll went through the positions between where it started and ended */
        function isAnimated(positions: (number | undefined)[], from: number, to: number) {
            return positions.some(
                (top) =>
                    top !== undefined &&
                    top > Math.min(from, to) + 1 &&
                    top < Math.max(from, to) - 1,
            );
        }

        afterEach(() => {
            vi.restoreAllMocks();
        });

        it('centers the selected option from the middle of the list on mount', async () => {
            const screen = await render(<TimeSelection value={middle} />);

            expect(isCentered(screen, 'Hours', '10')).toBe(true);
            // Seven rows are visible: three above the selected one and three below
            expect(column(screen, 'Hours').element().clientHeight).toBe(
                option(screen, 'Hours', '10').element().clientHeight * 7,
            );
        });

        it('centers the first and the last option too', async () => {
            const screen = await render(<TimeSelection value={time('2024-01-15T00:59:00')} />);

            expect(isCentered(screen, 'Hours', '00')).toBe(true);
            expect(getRowGaps(screen, 'Hours', '00').scrollTop).toBe(0);

            const last = getRowGaps(screen, 'Minutes', '59');
            expect(isCentered(screen, 'Minutes', '59')).toBe(true);
            expect(last.scrollTop).toBe(last.maxScrollTop);
        });

        it('starts from the first option at the top while nothing is selected', async () => {
            const screen = await render(<Controlled value={null} />);

            expect(getRowGaps(screen, 'Hours', '00').top).toBe(0);
            expect(getRowGaps(screen, 'Minutes', '00').top).toBe(0);

            await option(screen, 'Hours', '00').click();
            await expect.poll(() => isCentered(screen, 'Hours', '00')).toBe(true);
        });

        it('scrolls instantly on mount and smoothly after it', async () => {
            const positions = spyOnScroll();
            const screen = await render(<Controlled value={null} />);
            const hours = column(screen, 'Hours').element();
            const minutes = column(screen, 'Minutes').element();

            // Both columns are put at their first row on mount, at once
            expect(positions(hours)).toHaveLength(1);
            expect(positions(minutes)).toHaveLength(1);

            // The minutes get their first selection with the pick of an hour, and were already
            // visible. The hours are not watched: the click itself scrolls them to its option
            const minutesFrom = minutes.scrollTop;
            await option(screen, 'Hours', '13').click();
            await expect.poll(() => isCentered(screen, 'Minutes', '00')).toBe(true);
            expect(isAnimated(positions(minutes), minutesFrom, minutes.scrollTop)).toBe(true);
        });

        it('brings a column scrolled away back to its option when another unit is picked', async () => {
            const screen = await render(<Controlled value={middle} />);
            const hours = column(screen, 'Hours').element();

            await option(screen, 'Hours', '12').click();
            await expect.poll(() => isCentered(screen, 'Hours', '12')).toBe(true);

            // The selected hour is scrolled out of view by hand
            hours.scrollTop = hours.scrollHeight;
            await expect.poll(() => isCentered(screen, 'Hours', '12')).toBe(false);

            await option(screen, 'Minutes', '31').click();
            await expect.poll(() => isCentered(screen, 'Hours', '12')).toBe(true);
            await expect.poll(() => isCentered(screen, 'Minutes', '31')).toBe(true);

            // A pick of the option that is already selected does the same
            hours.scrollTop = 0;
            await option(screen, 'Minutes', '31').click();
            await expect.poll(() => isCentered(screen, 'Hours', '12')).toBe(true);
        });

        it('keeps a manual scroll while the value stays the same and drops it when it changes', async () => {
            const settle = () => new Promise((resolve) => setTimeout(resolve, 400));
            const screen = await render(<TimeSelection value={middle} />);
            const hours = column(screen, 'Hours').element();

            // Another object of the same moment, as a controlled parent often passes
            hours.scrollTop = 0;
            await screen.rerender(<TimeSelection value={time('2024-01-15T10:30:00')} />);
            await settle();
            expect(hours.scrollTop).toBe(0);

            // A resize is not a reason to scroll back either
            await screen.rerender(
                <TimeSelection value={time('2024-01-15T10:30:00')} style={{height: 120}} />,
            );
            await expect.poll(() => hours.clientHeight).toBe(120);
            await settle();
            expect(hours.scrollTop).toBe(0);

            // Another moment from the outside brings the column back to its option
            await screen.rerender(<TimeSelection value={time('2024-01-15T10:45:00')} />);
            await expect.poll(() => isCentered(screen, 'Hours', '10')).toBe(true);
        });

        it('does not animate the first centering of a column that was hidden', async () => {
            const positions = spyOnScroll();
            const screen = await render(
                <div style={{display: 'none'}}>
                    <TimeSelection value={middle} />
                </div>,
            );
            expect(positions()).toEqual([]);

            // The columns appear, and the selection of one of them changes in the same render
            await screen.rerender(
                <div>
                    <TimeSelection value={time('2024-01-15T13:30:00')} />
                </div>,
            );
            await expect.poll(() => isCentered(screen, 'Hours', '13')).toBe(true);
            expect(isCentered(screen, 'Minutes', '30')).toBe(true);
            expect(positions(column(screen, 'Hours').element())).toHaveLength(1);
            expect(positions(column(screen, 'Minutes').element())).toHaveLength(1);
        });

        it('shows the scrollbar only under the pointer and keeps the width of the rows', async () => {
            const screen = await render(
                <div>
                    <TimeSelection value={middle} />
                    <button type="button">Outside</button>
                </div>,
            );
            const hours = column(screen, 'Hours').element();
            const rowWidth = () =>
                option(screen, 'Hours', '10').element().getBoundingClientRect().width;

            await userEvent.hover(screen.getByRole('button', {name: 'Outside'}));
            expect(getComputedStyle(hours).overflowY).toBe('hidden');
            const width = rowWidth();

            await userEvent.hover(option(screen, 'Hours', '10'));
            expect(getComputedStyle(hours).overflowY).toBe('auto');
            expect(rowWidth()).toBe(width);
        });

        it('centers the selected option again when its row moves', async () => {
            const screen = await render(<TimeSelection value={middle} size="m" />);
            expect(isCentered(screen, 'Hours', '10')).toBe(true);

            await screen.rerender(<TimeSelection value={middle} size="xl" />);
            await expect.poll(() => isCentered(screen, 'Hours', '10')).toBe(true);
        });

        it('centers the selected option again after the column was hidden and shown', async () => {
            const ui = (display?: 'none') => (
                <div style={{display}}>
                    <TimeSelection value={middle} />
                </div>
            );
            const screen = await render(ui());
            column(screen, 'Hours').element().scrollTop = 0;

            await screen.rerender(ui('none'));
            // The column has to stay hidden for a frame to be seen as hidden
            await new Promise((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(resolve)),
            );
            await screen.rerender(ui());
            await expect.poll(() => isCentered(screen, 'Hours', '10')).toBe(true);
        });
    });
});

const skipVisualRegressionTests = !import.meta.env.VITE_CI || server.browser !== 'chromium';

describe.skipIf(skipVisualRegressionTests)('Visual tests', () => {
    // The pointer rests where an earlier test left it: without this a row under it gets hovered
    const still = {pointerEvents: 'none'} as const;

    test('with milliseconds', async () => {
        const screen = await render(
            <TimeSelection
                data-qa="time-selection"
                style={still}
                value={time('2024-01-15T10:30:45.250')}
                views={['hours', 'minutes', 'seconds', 'milliseconds']}
                timeSteps={{milliseconds: 50}}
            />,
        );
        await expect(screen.getByTestId('time-selection')).toMatchScreenshot();
    });

    test('with unavailable options', async () => {
        const screen = await render(
            <TimeSelection
                data-qa="time-selection"
                style={still}
                value={value}
                minValue={time('2024-01-15T09:28:00')}
                maxValue={time('2024-01-15T11:31:00')}
            />,
        );
        await expect(screen.getByTestId('time-selection')).toMatchScreenshot();
    });

    test('sizes', async () => {
        const screen = await render(
            <div data-qa="time-selection" style={{...still, display: 'inline-flex', gap: 16}}>
                <TimeSelection size="s" value={value} ampm />
                <TimeSelection size="m" value={value} ampm />
                <TimeSelection size="l" value={value} ampm />
                <TimeSelection size="xl" value={value} ampm />
            </div>,
        );
        await expect(screen.getByTestId('time-selection')).toMatchScreenshot();
    });
});
