import {dateTime} from '@gravity-ui/date-utils';
import type {DateTime} from '@gravity-ui/date-utils';
import {describe, expect, it, test, vi} from 'vitest';
import {server, userEvent} from 'vitest/browser';
import type {Locator} from 'vitest/browser';

import {render} from '#test-utils/utils';

import {cleanString} from '../../DateField/utils';
import type {TimeSelectionView} from '../../TimeSelection';
import {TimePanel} from '../TimePanel';

type Scope = {getByRole: Locator['getByRole']};

function time(input: string) {
    return dateTime({input: `${input}Z`, timeZone: 'UTC'});
}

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

function field(scope: Scope, name?: string) {
    return scope.getByRole('textbox', {name}).element() as HTMLInputElement;
}

/** Focuses the field at its first section */
function focusField(element: HTMLInputElement) {
    element.setSelectionRange(0, 0);
    element.focus();
}

function lastValue(onUpdate: ReturnType<typeof vi.fn>) {
    return (onUpdate.mock.lastCall?.[0] as DateTime).format('YYYY-MM-DDTHH:mm:ss.SSS');
}

describe('TimePanel', () => {
    it('edits the time of one value with the field and the columns', async () => {
        const onUpdate = vi.fn();
        const screen = await render(
            <TimePanel
                defaultValue={time('2024-01-15T10:30:00')}
                fieldProps={{label: 'Time'}}
                onUpdate={onUpdate}
            />,
        );

        // A pick of the selected option changes nothing
        await option(screen, 'Hours', '10').click();
        expect(onUpdate).not.toHaveBeenCalled();

        await option(screen, 'Hours', '14').click();
        expect(lastValue(onUpdate)).toBe('2024-01-15T14:30:00.000');
        expect(cleanString(field(screen, 'Time').value)).toBe('14:30');

        focusField(field(screen, 'Time'));
        await userEvent.keyboard('09');
        expect(lastValue(onUpdate)).toBe('2024-01-15T09:30:00.000');
        expect(selectedLabels(screen)).toEqual(['09', '30']);
    });

    it.each([
        ['a pick', (screen: Scope) => option(screen, 'Hours', '09').click()],
        [
            'a typed time',
            async (screen: Scope) => {
                focusField(field(screen));
                await userEvent.keyboard('0900');
            },
        ],
    ])('applies %s to placeholderValue while the value is empty', async (_name, edit) => {
        const onUpdate = vi.fn();
        const screen = await render(
            <TimePanel placeholderValue={time('2024-01-15T00:00:00')} onUpdate={onUpdate} />,
        );

        await edit(screen);
        expect(lastValue(onUpdate)).toBe('2024-01-15T09:00:00.000');
    });

    it.each<[TimeSelectionView[] | undefined, boolean, string]>([
        [undefined, true, '03:30 PM'],
        [['hours', 'minutes', 'seconds'], false, '15:30:45'],
        [['hours', 'minutes', 'seconds', 'milliseconds'], false, '15:30:45.250'],
        [['minutes', 'seconds'], false, '30:45'],
    ])('builds the format of the field from views %j and ampm %s', async (views, ampm, text) => {
        const screen = await render(
            <TimePanel
                value={time('2024-01-15T15:30:45.250')}
                views={views}
                ampm={ampm}
                timeSteps={{milliseconds: 50}}
            />,
        );

        expect(cleanString(field(screen).value)).toBe(text);
    });
});

const skipVisualRegressionTests = !import.meta.env.VITE_CI || server.browser !== 'chromium';

describe.skipIf(skipVisualRegressionTests)('Visual tests', () => {
    test('default', async () => {
        const screen = await render(
            <TimePanel
                data-qa="time-panel"
                style={{pointerEvents: 'none'}}
                value={time('2024-01-15T10:30:45')}
                views={['hours', 'minutes', 'seconds']}
            />,
        );
        await expect(screen.getByTestId('time-panel')).toMatchScreenshot();
    });
});
