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
    return scope.getByRole('spinbutton', {name, exact: true});
}

function rows(scope: Scope, columnName: string) {
    return Array.from(
        column(scope, columnName).element().querySelectorAll<HTMLElement>('[aria-hidden]'),
    );
}

/**
 * The rows are hidden from assistive technologies, so they are found by their text. A click
 * scrolls a row out of view into it first, so the tests click the visible ones: three rows
 * above the middle one and three below
 */
function row(scope: Scope, columnName: string, label: string) {
    const element = rows(scope, columnName).find((child) => child.textContent === label);
    if (!element) {
        throw new Error(`No row ${label} in ${columnName}`);
    }
    return element;
}

function rowLabels(scope: Scope, columnName: string) {
    return rows(scope, columnName).map((child) => child.textContent);
}

function columnLabels(scope: Scope) {
    return scope
        .getByRole('spinbutton')
        .elements()
        .map((element) => element.getAttribute('aria-label'));
}

function valueTexts(scope: Scope) {
    return scope
        .getByRole('spinbutton')
        .elements()
        .map((element) => element.getAttribute('aria-valuetext'));
}

/** The column that holds DOM focus and its value, like `Hours 10` */
function focused() {
    const element = document.activeElement;
    return element?.getAttribute('role') === 'spinbutton'
        ? `${element.getAttribute('aria-label')} ${element.getAttribute('aria-valuetext')}`
        : null;
}

function lastValue(onUpdate: Mock, format = FORMAT) {
    return (onUpdate.mock.lastCall?.[0] as DateTime).format(format);
}

function isCentered(scope: Scope, columnName: string, label: string) {
    const scrollerRect = column(scope, columnName).element().getBoundingClientRect();
    const rowRect = row(scope, columnName, label).getBoundingClientRect();
    return Math.abs(rowRect.top - scrollerRect.top - (scrollerRect.bottom - rowRect.bottom)) <= 1;
}

/** Scrolls the row to the middle of the column, past it by `offset`, as a user would */
function scrollToRow(scope: Scope, columnName: string, label: string, offset = 0) {
    const scroller = column(scope, columnName).element();
    const target = row(scope, columnName, label);
    // A wheel tells the scroll of the user from the scroll of the code
    scroller.dispatchEvent(new WheelEvent('wheel', {bubbles: true}));
    scroller.scrollTop =
        target.offsetTop + target.offsetHeight / 2 - scroller.clientHeight / 2 + offset;
}

function settle() {
    return new Promise((resolve) => setTimeout(resolve, 400));
}

function Controlled(props: TimeSelectionProps) {
    const [current, setCurrent] = React.useState(props.value ?? null);
    return (
        <TimeSelection
            {...props}
            value={current}
            onUpdate={(next, view, source) => {
                setCurrent(next);
                props.onUpdate?.(next, view, source);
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
        ])('shows %s on the 12-hour clock with ampm', async (input, texts) => {
            const screen = await render(<TimeSelection value={time(input)} ampm />);

            expect(rowLabels(screen, 'Hours').join(' ')).toBe(
                '12 01 02 03 04 05 06 07 08 09 10 11',
            );
            expect(rowLabels(screen, 'AM/PM')).toEqual(['AM', 'PM']);
            expect(valueTexts(screen)).toEqual(texts);
        });

        it('changes the hour and the half of the day separately with ampm', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <Controlled value={time('2024-01-15T15:30:00')} ampm onUpdate={onUpdate} />,
            );

            await userEvent.click(row(screen, 'Hours', '12'));
            expect(lastValue(onUpdate)).toBe('2024-01-15T12:30:00');

            await userEvent.click(row(screen, 'Hours', '02'));
            expect(lastValue(onUpdate)).toBe('2024-01-15T14:30:00');

            await userEvent.click(row(screen, 'AM/PM', 'AM'));
            expect(lastValue(onUpdate)).toBe('2024-01-15T02:30:00');
            expect(onUpdate).toHaveBeenLastCalledWith(expect.anything(), 'meridiem', 'click');
        });
    });

    describe('steps', () => {
        it('renders the options of a column by its step and stops at the nearest one off it', async () => {
            const screen = await render(
                <TimeSelection
                    value={time('2024-01-15T10:20:00')}
                    views={['hours', 'minutes', 'seconds']}
                    timeSteps={{hours: 0, minutes: 15}}
                />,
            );

            // An invalid step falls back to 1
            expect(rowLabels(screen, 'Hours')).toHaveLength(24);
            expect(rowLabels(screen, 'Minutes')).toEqual(['00', '15', '30', '45']);
            expect(rowLabels(screen, 'Seconds')).toHaveLength(60);
            expect(valueTexts(screen)).toEqual(['10', '20', '00']);
            expect(isCentered(screen, 'Minutes', '15')).toBe(true);
        });
    });

    describe('selection', () => {
        it('changes only the unit of the clicked option and reports its view and source', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <TimeSelection
                    value={value}
                    views={['hours', 'minutes', 'seconds']}
                    onUpdate={onUpdate}
                />,
            );

            // The option that is already selected keeps the value
            await userEvent.click(row(screen, 'Hours', '10'));
            expect(onUpdate).not.toHaveBeenCalled();

            await userEvent.click(row(screen, 'Hours', '12'));
            expect(lastValue(onUpdate)).toBe('2024-01-15T12:30:45');

            await userEvent.click(row(screen, 'Minutes', '33'));
            expect(lastValue(onUpdate)).toBe('2024-01-15T10:33:45');

            await userEvent.click(row(screen, 'Seconds', '47'));
            expect(lastValue(onUpdate)).toBe('2024-01-15T10:30:47');
            expect(onUpdate.mock.calls.map(([, view, source]) => `${view} ${source}`)).toEqual([
                'hours click',
                'minutes click',
                'seconds click',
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

            const milliseconds = rowLabels(screen, 'Milliseconds');
            expect(milliseconds).toHaveLength(20);
            expect(milliseconds.slice(0, 3)).toEqual(['000', '050', '100']);
            expect(milliseconds[19]).toBe('950');
            expect(valueTexts(screen)[3]).toBe('250');

            await userEvent.click(row(screen, 'Milliseconds', '400'));
            expect(lastValue(onUpdate, MS_FORMAT)).toBe('2024-01-15T10:30:45.400');

            await userEvent.click(row(screen, 'Hours', '08'));
            expect(lastValue(onUpdate, MS_FORMAT)).toBe('2024-01-15T08:30:45.400');
        });

        it('works uncontrolled with defaultValue', async () => {
            const onUpdate = vi.fn();
            const screen = await render(<TimeSelection defaultValue={value} onUpdate={onUpdate} />);

            await userEvent.click(row(screen, 'Hours', '12'));
            await expect.poll(() => valueTexts(screen)).toEqual(['12', '30']);

            await userEvent.click(row(screen, 'Minutes', '33'));
            expect(lastValue(onUpdate)).toBe('2024-01-15T12:33:45');
        });

        it('stops at the placeholder while the value is null and picks from it', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <Controlled
                    value={null}
                    placeholderValue={time('2024-03-10T08:15:20')}
                    onUpdate={onUpdate}
                />,
            );
            expect(valueTexts(screen)).toEqual([null, null]);
            expect(isCentered(screen, 'Hours', '08')).toBe(true);
            expect(isCentered(screen, 'Minutes', '15')).toBe(true);

            await userEvent.click(row(screen, 'Hours', '09'));
            expect(onUpdate).toHaveBeenCalledTimes(1);
            expect(lastValue(onUpdate)).toBe('2024-03-10T09:15:20');
            await expect.poll(focused).toBe('Minutes 15');
        });

        it('uses today at midnight when there is neither a value nor a placeholder', async () => {
            const onUpdate = vi.fn();
            const screen = await render(<TimeSelection timeZone="UTC" onUpdate={onUpdate} />);
            const today = dateTime({timeZone: 'UTC'}).format('YYYY-MM-DD');

            await userEvent.click(row(screen, 'Hours', '02'));
            const next = onUpdate.mock.calls[0][0] as DateTime;
            expect(next.timeZone('UTC').format(FORMAT)).toBe(`${today}T02:00:00`);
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
            await expect.element(column(screen, 'Hours')).toHaveAttribute('aria-valuetext', '19');
            await expect.element(column(screen, 'Hours')).toHaveAttribute('aria-valuemin', '18');

            await userEvent.click(row(screen, 'Hours', '20'));
            const next = onUpdate.mock.calls[0][0] as DateTime;
            expect(next.timeZone()).toBe('UTC');
            expect(next.format(FORMAT)).toBe('2024-01-15T11:30:45');
        });
    });

    describe('scroll', () => {
        const middle = time('2024-01-15T10:30:00');

        afterEach(() => {
            vi.restoreAllMocks();
        });

        /** How a column was scrolled from the code: instantly or smoothly */
        function spyOnScroll() {
            const scrollTo = vi.spyOn(Element.prototype, 'scrollTo');
            return (element: Element) =>
                scrollTo.mock.calls
                    .filter((_call, index) => scrollTo.mock.contexts[index] === element)
                    .map(([options]) => (options as ScrollToOptions).behavior);
        }

        it('picks the option a column stops at and goes back from a short scroll', async () => {
            const onUpdate = vi.fn();
            const screen = await render(<Controlled value={middle} onUpdate={onUpdate} />);

            scrollToRow(screen, 'Hours', '14');
            await expect.poll(() => onUpdate.mock.calls.length).toBe(1);
            expect(lastValue(onUpdate)).toBe('2024-01-15T14:30:00');
            expect(onUpdate).toHaveBeenLastCalledWith(expect.anything(), 'hours', 'scroll');

            scrollToRow(screen, 'Minutes', '30', 5);
            await settle();
            expect(isCentered(screen, 'Minutes', '30')).toBe(true);
            expect(onUpdate).toHaveBeenCalledTimes(1);
        });

        it('scrolls only between the available options and passes the unavailable ones among them', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <Controlled
                    value={time('2024-01-15T08:30:00')}
                    minValue={time('2024-01-15T08:00:00')}
                    maxValue={time('2024-01-15T20:59:00')}
                    isTimeUnavailable={(date, view) => view === 'hours' && date.hour() === 12}
                    onUpdate={onUpdate}
                />,
            );
            const hours = column(screen, 'Hours').element();
            const rowHeight = row(screen, 'Hours', '08').offsetHeight;

            // The options out of reach are still shown
            expect(rowLabels(screen, 'Hours')).toHaveLength(24);
            expect(hours.scrollTop).toBe(0);
            expect(hours.scrollHeight - hours.clientHeight).toBe(rowHeight * 12);

            scrollToRow(screen, 'Hours', '12', 5);
            await expect.poll(() => onUpdate.mock.calls.length).toBe(1);
            expect(lastValue(onUpdate)).toBe('2024-01-15T13:30:00');
        });

        it('goes back to the option of the value when the value does not change', async () => {
            const onUpdate = vi.fn();
            const screen = await render(<TimeSelection value={middle} onUpdate={onUpdate} />);

            scrollToRow(screen, 'Hours', '13');
            await expect.poll(() => onUpdate.mock.calls.length).toBe(1);
            await expect.poll(() => isCentered(screen, 'Hours', '10')).toBe(true);
        });

        it('centers the selected option on mount, the first and the last ones too', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <TimeSelection value={time('2024-01-15T00:59:00')} onUpdate={onUpdate} />,
            );
            const hours = column(screen, 'Hours').element();
            const minutes = column(screen, 'Minutes').element();

            expect(isCentered(screen, 'Hours', '00')).toBe(true);
            expect(hours.scrollTop).toBe(0);
            expect(isCentered(screen, 'Minutes', '59')).toBe(true);
            expect(minutes.scrollTop).toBe(minutes.scrollHeight - minutes.clientHeight);
            // Seven rows are visible: three above the middle one and three below
            expect(hours.clientHeight).toBe(row(screen, 'Hours', '00').offsetHeight * 7);
            await settle();
            expect(onUpdate).not.toHaveBeenCalled();
        });

        it('scrolls instantly on mount and smoothly after it', async () => {
            const behaviors = spyOnScroll();
            const screen = await render(<Controlled value={middle} />);
            const hours = column(screen, 'Hours').element();

            expect(behaviors(hours)).toEqual(['instant']);

            await userEvent.click(row(screen, 'Hours', '12'));
            await expect.poll(() => isCentered(screen, 'Hours', '12')).toBe(true);
            expect(behaviors(hours)).toEqual(['instant', 'smooth']);
        });

        it('does not animate the first centering of a column that was hidden', async () => {
            const behaviors = spyOnScroll();
            const screen = await render(
                <div style={{display: 'none'}}>
                    <TimeSelection value={middle} />
                </div>,
            );
            // A hidden column has no role
            const hours = screen.container.querySelector('[aria-label="Hours"]');
            expect(hours && behaviors(hours)).toEqual([]);

            // The columns appear, and the value changes in the same render
            await screen.rerender(
                <div>
                    <TimeSelection value={time('2024-01-15T13:30:00')} />
                </div>,
            );
            await expect.poll(() => isCentered(screen, 'Hours', '13')).toBe(true);
            await expect.poll(() => isCentered(screen, 'Minutes', '30')).toBe(true);
            expect(hours && behaviors(hours)).toEqual(['instant']);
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

            await screen.rerender(ui('none'));
            // The column has to stay hidden for a frame to be seen as hidden
            await new Promise((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(resolve)),
            );
            await screen.rerender(ui());
            await expect.poll(() => isCentered(screen, 'Hours', '10')).toBe(true);
        });
    });

    describe('keyboard', () => {
        it('changes the value with the arrows, PageUp, PageDown, Home and End', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <Controlled value={value} defaultFocusView="hours" onUpdate={onUpdate} />,
            );
            await expect.poll(focused).toBe('Hours 10');

            const hours: string[] = [];
            const keys = ['ArrowDown', 'ArrowUp', 'ArrowUp', 'PageDown', 'PageUp', 'End', 'Home'];
            for (const key of keys) {
                await userEvent.keyboard(`{${key}}`);
                hours.push(valueTexts(screen)[0] ?? '');
            }

            // The keys go the way the column scrolls: down to the later options
            expect(hours).toEqual(['11', '10', '09', '14', '09', '23', '00']);
            expect(onUpdate).toHaveBeenCalledTimes(keys.length);
            expect(lastValue(onUpdate)).toBe('2024-01-15T00:30:45');
            expect(onUpdate).toHaveBeenLastCalledWith(expect.anything(), 'hours', 'keyboard');
            expect(focused()).toBe('Hours 00');
            await expect.poll(() => isCentered(screen, 'Hours', '00')).toBe(true);
        });

        it('reports a held key when it is released or focus leaves', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <div>
                    <Controlled
                        value={time('2024-01-15T10:05:00')}
                        defaultFocusView="minutes"
                        onUpdate={onUpdate}
                    />
                    <button type="button">After</button>
                </div>,
            );
            await expect.poll(focused).toBe('Minutes 05');

            // The value is shown at once
            await userEvent.keyboard('{ArrowDown>20}');
            expect(focused()).toBe('Minutes 25');
            expect(onUpdate).not.toHaveBeenCalled();
            await userEvent.keyboard('{/ArrowDown}');
            expect(onUpdate).toHaveBeenCalledTimes(1);
            expect(lastValue(onUpdate)).toBe('2024-01-15T10:25:00');

            // The keys come back to the value, so there is nothing to report
            await userEvent.keyboard('{ArrowDown>3}{ArrowUp>3}{/ArrowUp}{/ArrowDown}');
            expect(focused()).toBe('Minutes 25');
            expect(onUpdate).toHaveBeenCalledTimes(1);

            await userEvent.keyboard('{ArrowDown>3}');
            await screen.getByRole('button', {name: 'After'}).click();
            await userEvent.keyboard('{/ArrowDown}');
            expect(onUpdate).toHaveBeenCalledTimes(2);
            expect(lastValue(onUpdate)).toBe('2024-01-15T10:28:00');
        });

        it('picks the option the column stops at with the first arrow while nothing is selected', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <Controlled
                    value={null}
                    placeholderValue={time('2024-03-10T08:15:20')}
                    defaultFocusView="hours"
                    onUpdate={onUpdate}
                />,
            );
            await expect.poll(focused).toBe('Hours null');

            await userEvent.keyboard('{ArrowDown}');
            expect(valueTexts(screen)).toEqual(['08', '15']);

            await userEvent.keyboard('{ArrowDown}');
            expect(lastValue(onUpdate)).toBe('2024-03-10T09:15:20');
        });

        it('moves focus to the next column with Enter, but not while it is held', async () => {
            const onUpdate = vi.fn();
            const onFocusViewUpdate = vi.fn();
            await render(
                <TimeSelection
                    value={value}
                    views={['hours', 'minutes', 'seconds']}
                    defaultFocusView="hours"
                    onUpdate={onUpdate}
                    onFocusViewUpdate={onFocusViewUpdate}
                />,
            );
            await expect.poll(focused).toBe('Hours 10');

            await userEvent.keyboard('{Enter>3}{/Enter}');
            await expect.poll(focused).toBe('Minutes 30');

            // The last column keeps focus
            await userEvent.keyboard('{Enter}{Enter}');
            await expect.poll(focused).toBe('Seconds 45');
            expect(onFocusViewUpdate.mock.calls.map(([view]) => view)).toEqual([
                'minutes',
                'seconds',
            ]);
            expect(onUpdate).not.toHaveBeenCalled();
        });

        it('moves focus to the next column after a click, without the focus ring', async () => {
            const onFocusViewUpdate = vi.fn();
            const screen = await render(
                <Controlled
                    value={value}
                    views={['hours', 'minutes', 'seconds']}
                    onFocusViewUpdate={onFocusViewUpdate}
                />,
            );

            await userEvent.click(row(screen, 'Hours', '08'));
            await expect.poll(focused).toBe('Minutes 30');
            expect(document.activeElement?.matches(':focus-visible')).toBe(false);
            expect(onFocusViewUpdate.mock.calls.map(([view]) => view)).toEqual([
                'hours',
                'minutes',
            ]);

            // The keys go on from there and show the ring
            await userEvent.keyboard('{Enter}');
            await expect.poll(focused).toBe('Seconds 45');
            expect(document.activeElement?.matches(':focus-visible')).toBe(true);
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

            await userEvent.keyboard('{ArrowRight}');
            await expect.poll(focused).toBe('Minutes 30');
            expect(onFocusViewUpdate).toHaveBeenLastCalledWith('minutes');

            // The AM/PM column takes focus but is not a view
            await userEvent.keyboard('{ArrowRight}');
            await expect.poll(focused).toBe('AM/PM AM');
            expect(onFocusViewUpdate).toHaveBeenCalledTimes(1);

            await userEvent.keyboard('{ArrowRight}');
            await expect.poll(focused).toBe('AM/PM AM');

            await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
            await expect.poll(focused).toBe('Hours 10');
            expect(onFocusViewUpdate.mock.calls.map(([view]) => view)).toEqual([
                'minutes',
                'hours',
            ]);
            expect(onUpdate).not.toHaveBeenCalled();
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

        it('has one tab stop: the column focused last', async () => {
            const screen = await render(
                <div>
                    <input aria-label="Before" />
                    <TimeSelection value={value} ampm />
                    <input aria-label="After" />
                </div>,
            );
            const before = screen.getByRole('textbox', {name: 'Before'});

            await before.click();
            await userEvent.tab();
            await expect.poll(focused).toBe('Hours 10');
            await userEvent.tab();
            await expect.element(screen.getByRole('textbox', {name: 'After'})).toHaveFocus();

            await userEvent.tab({shift: true});
            await userEvent.keyboard('{ArrowRight}{ArrowRight}');
            await expect.poll(focused).toBe('AM/PM AM');
            await userEvent.tab({shift: true});
            await expect.element(before).toHaveFocus();
            await userEvent.tab();
            await expect.poll(focused).toBe('AM/PM AM');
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
        it('makes available only the options whose interval is in minValue and maxValue', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <TimeSelection
                    value={time('2024-01-15T10:30:00')}
                    minValue={time('2024-01-15T10:20:30')}
                    maxValue={time('2024-01-15T18:00:00')}
                    onUpdate={onUpdate}
                />,
            );

            // A part of the hour and of the minute is enough
            await expect.element(column(screen, 'Hours')).toHaveAttribute('aria-valuemin', '10');
            await expect.element(column(screen, 'Hours')).toHaveAttribute('aria-valuemax', '18');
            await expect.element(column(screen, 'Minutes')).toHaveAttribute('aria-valuemin', '20');
            await expect.element(column(screen, 'Minutes')).toHaveAttribute('aria-valuemax', '59');

            // An unavailable row takes no pointer events
            await userEvent.click(row(screen, 'Hours', '09'), {force: true});
            expect(onUpdate).not.toHaveBeenCalled();
        });

        it('makes no option available when the date is out of range', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <TimeSelection
                    value={time('2024-01-15T10:30:00')}
                    minValue={time('2024-01-16T00:00:00')}
                    onUpdate={onUpdate}
                />,
            );

            await expect.element(column(screen, 'Hours')).not.toHaveAttribute('aria-valuemin');
            await expect.element(column(screen, 'Minutes')).not.toHaveAttribute('aria-valuemin');
            await userEvent.click(row(screen, 'Hours', '11'), {force: true});
            expect(onUpdate).not.toHaveBeenCalled();
        });

        it.each<[string, Partial<TimeSelectionProps>]>([
            ['out of range', {maxValue: time('2024-01-15T11:00:00')}],
            [
                'rejected for the hour it gives',
                {isTimeUnavailable: (date, view) => view === 'hours' && date.hour() === 22},
            ],
        ])('makes a half of the day %s unavailable', async (_reason, props) => {
            const screen = await render(
                <TimeSelection value={time('2024-01-15T10:30:00')} ampm {...props} />,
            );

            await expect.element(column(screen, 'AM/PM')).toHaveAttribute('aria-valuemax', '0');
        });

        it('keeps the picked value within minValue and maxValue', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <Controlled
                    value={time('2024-01-15T12:10:00')}
                    minValue={time('2024-01-15T10:20:00')}
                    maxValue={time('2024-01-15T13:05:00')}
                    onUpdate={onUpdate}
                />,
            );

            await userEvent.click(row(screen, 'Hours', '10'));
            expect(lastValue(onUpdate)).toBe('2024-01-15T10:20:00');
            // Focus goes to the minute of the new value
            await expect.poll(focused).toBe('Minutes 20');

            await userEvent.click(row(screen, 'Hours', '13'));
            expect(lastValue(onUpdate)).toBe('2024-01-15T13:05:00');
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
            await expect.element(column(screen, 'Hours')).toHaveAttribute('aria-valuemin', '15');
            await expect.element(column(screen, 'Minutes')).toHaveAttribute('aria-valuemin', '20');
            expect(isCentered(screen, 'Hours', '15')).toBe(true);

            // 18:00 is in range, so nothing comes from the bound
            await userEvent.click(row(screen, 'Hours', '18'));
            expect(lastValue(onUpdate, MS_FORMAT)).toBe('2024-03-10T18:00:00.000');

            // 00:23 is not: the hour comes from the bound, the units below the minute do not
            await userEvent.click(row(screen, 'Minutes', '23'));
            expect(lastValue(onUpdate, MS_FORMAT)).toBe('2024-03-10T15:23:00.000');
        });

        it('skips the options isTimeUnavailable rejects', async () => {
            const onUpdate = vi.fn();
            const isTimeUnavailable = vi.fn(
                (date: DateTime, view: TimeSelectionView) =>
                    (view === 'hours' && date.hour() === 13) ||
                    (view === 'minutes' && date.minute() % 2 === 1),
            );
            const screen = await render(
                <Controlled
                    value={time('2024-01-15T12:30:45')}
                    isTimeUnavailable={isTimeUnavailable}
                    defaultFocusView="hours"
                    onUpdate={onUpdate}
                />,
            );
            await expect.poll(focused).toBe('Hours 12');

            // The callback gets the value with the unit of the option put into it
            const hourCall = isTimeUnavailable.mock.calls.find(
                ([date, view]) => view === 'hours' && date.hour() === 13,
            );
            expect(hourCall?.[0].format(FORMAT)).toBe('2024-01-15T13:30:45');

            await userEvent.keyboard('{ArrowDown}{ArrowRight}{ArrowDown}');
            expect(valueTexts(screen)).toEqual(['14', '32']);
            expect(lastValue(onUpdate)).toBe('2024-01-15T14:32:45');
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

            expect(rowLabels(screen, 'Hours')).toEqual(['09', '10', '11', '12']);
            expect(rowLabels(screen, 'Minutes')).toEqual(['00', '10', '25', '40']);
            // The minute of the value is left out, so its column stops at the nearest one
            expect(valueTexts(screen)).toEqual(['10', '30']);
            expect(isCentered(screen, 'Minutes', '25')).toBe(true);

            await userEvent.click(row(screen, 'Minutes', '40'));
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
            expect(rowLabels(screen, 'Minutes')).toHaveLength(60);

            // 12:30 is out of range: the value becomes 12:00, and only that minute is left
            await userEvent.click(row(screen, 'Hours', '12'));
            await expect.poll(() => rowLabels(screen, 'Minutes')).toEqual(['00']);
            await expect.poll(focused).toBe('Minutes 00');
            expect(valueTexts(screen)).toEqual(['12', '00']);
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

            expect(rowLabels(screen, 'Minutes')).toEqual(['00', '10', '25', '40']);
            await expect.element(column(screen, 'Minutes')).not.toHaveAttribute('aria-valuemin');
        });
    });

    describe('readOnly and disabled', () => {
        it('keeps the value and the column when readOnly', async () => {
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

            await userEvent.keyboard('{ArrowUp}{End}');
            await userEvent.click(row(screen, 'Hours', '12'));
            scrollToRow(screen, 'Hours', '13');
            await settle();

            expect(onUpdate).not.toHaveBeenCalled();
            expect(focused()).toBe('Hours 10');
            await expect.poll(() => isCentered(screen, 'Hours', '10')).toBe(true);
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
            await expect.element(column(screen, 'Hours')).toHaveAttribute('aria-disabled', 'true');
            expect(document.activeElement).toBe(document.body);

            await userEvent.click(row(screen, 'Hours', '12'), {force: true});
            expect(onUpdate).not.toHaveBeenCalled();
        });
    });
});

const skipVisualRegressionTests = !import.meta.env.VITE_CI || server.browser !== 'chromium';

describe.skipIf(skipVisualRegressionTests)('Visual tests', () => {
    test('with milliseconds', async () => {
        const screen = await render(
            <TimeSelection
                data-qa="time-selection"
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
                value={value}
                minValue={time('2024-01-15T09:28:00')}
                maxValue={time('2024-01-15T11:31:00')}
            />,
        );
        await expect(screen.getByTestId('time-selection')).toMatchScreenshot();
    });

    test('without a value', async () => {
        const screen = await render(
            <TimeSelection
                data-qa="time-selection"
                value={null}
                placeholderValue={time('2024-01-15T10:30:00')}
            />,
        );
        await expect(screen.getByTestId('time-selection')).toMatchScreenshot();
    });

    test('sizes', async () => {
        const screen = await render(
            <div data-qa="time-selection" style={{display: 'inline-flex', gap: 16}}>
                <TimeSelection size="s" value={value} ampm />
                <TimeSelection size="m" value={value} ampm />
                <TimeSelection size="l" value={value} ampm />
                <TimeSelection size="xl" value={value} ampm />
            </div>,
        );
        await expect(screen.getByTestId('time-selection')).toMatchScreenshot();
    });
});
