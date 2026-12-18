import React from 'react';

import {dateTime} from '@gravity-ui/date-utils';
import type {DateTime} from '@gravity-ui/date-utils';
import {describe, expect, it, test, vi} from 'vitest';
import {server, userEvent} from 'vitest/browser';
import type {Locator} from 'vitest/browser';

import {render} from '#test-utils/utils';

import {cleanString} from '../../DateField/utils';
import type {RangeValue} from '../../types';
import {RangeTimePanel} from '../RangeTimePanel';
import type {RangeTimePanelPart, RangeTimePanelProps} from '../types';

type Scope = {getByRole: Locator['getByRole']};

const FORMAT = 'YYYY-MM-DDTHH:mm:ss.SSS';

function time(input: string) {
    return dateTime({input: `${input}Z`, timeZone: 'UTC'});
}

const value = {end: time('2024-01-15T18:45:00'), start: time('2024-01-15T10:30:00')};
const labels = {endFieldProps: {label: 'To'}, startFieldProps: {label: 'From'}};

function option(scope: Scope, columnName: string, name: string) {
    return scope
        .getByRole('listbox', {name: columnName, exact: true})
        .getByRole('option', {name, exact: true});
}

function selectedLabels(scope: Scope) {
    return scope
        .getByRole('option')
        .elements()
        .filter((element) => element.getAttribute('aria-selected') === 'true')
        .map((element) => element.textContent);
}

/** Whether the option is in the middle of the visible part of its column */
function isCentered(scope: Scope, columnName: string, name: string) {
    const column = scope
        .getByRole('listbox', {name: columnName, exact: true})
        .element()
        .getBoundingClientRect();
    const row = option(scope, columnName, name).element().getBoundingClientRect();
    return Math.abs(row.top - column.top - (column.bottom - row.bottom)) <= 1;
}

function field(scope: Scope, name: string) {
    return scope.getByRole('textbox', {name}).element() as HTMLInputElement;
}

function selectedText(element: HTMLInputElement) {
    return cleanString(element.value.slice(element.selectionStart ?? 0, element.selectionEnd ?? 0));
}

function lastValue(onUpdate: ReturnType<typeof vi.fn>) {
    const range = onUpdate.mock.lastCall?.[0] as RangeValue<DateTime | null>;
    return {end: range.end?.format(FORMAT) ?? null, start: range.start?.format(FORMAT) ?? null};
}

function Controlled(props: RangeTimePanelProps) {
    const [activePart, setActivePart] = React.useState<RangeTimePanelPart>('start');
    const [current, setCurrent] = React.useState(props.value ?? {end: null, start: null});
    return (
        <RangeTimePanel
            {...props}
            activePart={activePart}
            onActivePartUpdate={(part) => {
                setActivePart(part);
                props.onActivePartUpdate?.(part);
            }}
            value={current}
            onUpdate={(next) => {
                setCurrent(next);
                props.onUpdate?.(next);
            }}
        />
    );
}

describe('RangeTimePanel', () => {
    it('edits the part of the row that has focus with the columns', async () => {
        const onUpdate = vi.fn();
        const screen = await render(
            <RangeTimePanel {...labels} defaultValue={value} onUpdate={onUpdate} />,
        );
        expect(selectedLabels(screen)).toEqual(['10', '30']);

        // A pick of the selected option changes nothing
        await option(screen, 'Hours', '10').click();
        expect(onUpdate).not.toHaveBeenCalled();

        await option(screen, 'Hours', '11').click();
        expect(lastValue(onUpdate)).toEqual({
            end: '2024-01-15T18:45:00.000',
            start: '2024-01-15T11:30:00.000',
        });

        field(screen, 'To').focus();
        await expect.poll(() => selectedLabels(screen)).toEqual(['18', '45']);
        // The columns stand at the value of the new part at once, without a scroll animation
        expect(isCentered(screen, 'Hours', '18')).toBe(true);

        await option(screen, 'Hours', '20').click();
        expect(lastValue(onUpdate)).toEqual({
            end: '2024-01-15T20:45:00.000',
            start: '2024-01-15T11:30:00.000',
        });
    });

    it.each([
        [false, 'Minutes', '15'],
        [true, 'AM/PM', 'PM'],
    ])(
        'focuses the hours of the end after a pick in the last column of the start (ampm %s)',
        async (ampm, columnName, name) => {
            const onActivePartUpdate = vi.fn();
            const screen = await render(
                <Controlled
                    {...labels}
                    value={value}
                    ampm={ampm}
                    onActivePartUpdate={onActivePartUpdate}
                />,
            );

            await option(screen, 'Hours', '11').click();
            expect(onActivePartUpdate).not.toHaveBeenCalled();

            await option(screen, columnName, name).click();
            expect(document.activeElement).toBe(field(screen, 'To'));
            await expect.poll(() => selectedText(field(screen, 'To'))).toBe(ampm ? '06' : '18');
            expect(onActivePartUpdate.mock.calls).toEqual([['end']]);

            // The same pick in the end leaves the focus in the column
            await option(screen, columnName, name).click();
            expect(document.activeElement?.closest('[role="listbox"]')).toHaveAccessibleName(
                columnName,
            );
            expect(onActivePartUpdate).toHaveBeenCalledTimes(1);
        },
    );

    it('labels the fields From and To by default, as wide as each other', async () => {
        const screen = await render(<RangeTimePanel />);
        const width = (name: string) =>
            field(screen, name).labels?.[0]?.getBoundingClientRect().width;

        expect(width('From')).toBeGreaterThan(0);
        expect(width('To')).toBe(width('From'));

        await screen.rerender(
            <RangeTimePanel startFieldProps={{label: 'Start'}} endFieldProps={{label: ''}} />,
        );
        expect(width('Start')).toBeGreaterThan(0);
        const end = screen.getByRole('textbox').last().element() as HTMLInputElement;
        expect(end.labels).toHaveLength(0);
    });

    it('empties a part with the clear button, focuses its field and fills it from its placeholder', async () => {
        const onActivePartUpdate = vi.fn();
        const onUpdate = vi.fn();
        const screen = await render(
            <Controlled
                value={value}
                placeholderValue={time('2024-01-15T12:00:00')}
                startFieldProps={{hasClear: true, label: 'From'}}
                endFieldProps={{hasClear: true, label: 'To'}}
                onActivePartUpdate={onActivePartUpdate}
                onUpdate={onUpdate}
            />,
        );
        const clearStart = () => screen.getByRole('button', {name: 'Clear'}).first().click();
        const clearEnd = () => screen.getByRole('button', {name: 'Clear'}).last().click();

        field(screen, 'From').focus();
        await clearEnd();
        expect(lastValue(onUpdate)).toEqual({end: null, start: '2024-01-15T10:30:00.000'});
        expect(document.activeElement).toBe(field(screen, 'To'));
        expect(onActivePartUpdate.mock.calls).toEqual([['end']]);

        // Typing edits the end, and a typed end takes the end of its last unit
        await userEvent.keyboard('1400');
        expect(lastValue(onUpdate)).toEqual({
            end: '2024-01-15T14:00:59.999',
            start: '2024-01-15T10:30:00.000',
        });
        await expect.poll(() => selectedLabels(screen)).toEqual(['14', '00']);
        const calls = onUpdate.mock.calls.length;

        // Leaving the end field does not move it to the start of the minute
        await clearStart();
        await option(screen, 'Hours', '09').click();
        expect(lastValue(onUpdate)).toEqual({
            end: '2024-01-15T14:00:59.999',
            start: '2024-01-15T09:00:00.000',
        });
        expect(onUpdate).toHaveBeenCalledTimes(calls + 2);

        // The focus leaves a column for the field
        await clearEnd();
        expect(document.activeElement).toBe(field(screen, 'To'));
        expect(onActivePartUpdate.mock.calls).toEqual([['end'], ['start'], ['end']]);
        await option(screen, 'Hours', '20').click();
        expect(lastValue(onUpdate).end).toBe('2024-01-15T20:59:59.999');
    });
});

const skipVisualRegressionTests = !import.meta.env.VITE_CI || server.browser !== 'chromium';

describe.skipIf(skipVisualRegressionTests)('Visual tests', () => {
    test('default', async () => {
        const screen = await render(
            <RangeTimePanel
                data-qa="range-time-panel"
                style={{pointerEvents: 'none'}}
                startFieldProps={{hasClear: true, label: 'From'}}
                endFieldProps={{hasClear: true, label: 'To'}}
                value={value}
                views={['hours', 'minutes', 'seconds']}
            />,
        );
        await expect(screen.getByTestId('range-time-panel')).toMatchScreenshot();
    });
});
