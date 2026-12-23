import {dateTime} from '@gravity-ui/date-utils';
import {flushSync} from 'react-dom';
import {describe, expect, it, vi} from 'vitest';
import {userEvent} from 'vitest/browser';

import {render} from '#test-utils/utils';

import {DateField} from '../DateField';
import {cleanString} from '../utils';

describe('DateField', () => {
    it('should display the correct placeholder for empty and focused states', async () => {
        const screen = await render(
            <div>
                <DateField placeholder="Select date" format="DD.MM.YYYY" />
                <button type="button">Next</button>
            </div>,
        );
        const input = screen.getByRole('textbox').element() as HTMLInputElement;

        expect(input.placeholder).toBe('Select date');
        expect(input.value).toBe('');

        await userEvent.keyboard('{Tab}');

        expect(cleanString(input.value)).toBe('DD.MM.YYYY');

        await userEvent.keyboard('{Tab}');
        await expect.element(screen.getByRole('button', {name: 'Next'})).toHaveFocus();
        expect(input.value).toBe('');
    });

    it('should display the correct placeholder for changed states', async () => {
        const screen = await render(
            <div>
                <DateField
                    placeholder="Select date"
                    format="DD.MM.YYYY"
                    placeholderValue={dateTime({input: '2024-12-31'})}
                />
                <button type="button">Next</button>
            </div>,
        );
        const input = screen.getByRole('textbox').element() as HTMLInputElement;

        expect(input.placeholder).toBe('Select date');
        expect(input.value).toBe('');

        await userEvent.keyboard('{Tab}');

        expect(cleanString(input.value)).toBe('DD.MM.YYYY');

        await userEvent.keyboard('{ArrowUp}');

        expect(cleanString(input.value)).toBe('31.MM.YYYY');

        await userEvent.keyboard('{Tab}');
        await expect.element(screen.getByRole('button', {name: 'Next'})).toHaveFocus();

        expect(cleanString(input.value)).toBe('31.MM.YYYY');
    });

    it('moves to the next segment when ArrowRight follows focus immediately', async () => {
        const value = dateTime({input: '2024-12-31'});
        const screen = await render(<DateField defaultValue={value} format="DD.MM.YYYY" />);
        const input = screen.getByRole('textbox').element();
        if (!(input instanceof HTMLInputElement)) {
            throw new Error('Expected a date input');
        }

        flushSync(() => input.focus());
        input.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true}));

        await expect
            .poll(() =>
                cleanString(input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0)),
            )
            .toBe('12');
    });

    it('selects the clicked segment when the input gains focus', async () => {
        const value = dateTime({input: '2024-12-31'});
        const screen = await render(<DateField defaultValue={value} format="DD.MM.YYYY" />);
        const textbox = screen.getByRole('textbox');
        const input = textbox.element();
        if (!(input instanceof HTMLInputElement)) {
            throw new Error('Expected a date input');
        }

        input.style.font = '20px monospace';
        input.style.paddingInlineStart = '0';
        await textbox.click({position: {x: 12 * 8, y: input.clientHeight / 2}});
        await userEvent.keyboard('{ArrowUp}');

        expect(cleanString(input.value)).toBe('31.12.2025');
    });

    it('should focus previous section when backspacing on an empty date section', async () => {
        const value = dateTime({input: '2024-12-31'});
        const screen = await render(<DateField defaultValue={value} format="DD.MM.YYYY" />);
        const input = screen.getByRole('textbox').element() as HTMLInputElement;

        await userEvent.keyboard('{Tab}');
        await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');

        expect(cleanString(input.value)).toBe('31.12.2024');

        // Press backspace to delete '2024'
        for (let i = 0; i < 4; i++) {
            await userEvent.keyboard('{backspace}');
        }
        expect(cleanString(input.value)).toBe('31.12.YYYY');
        expect(input.selectionStart).toBe(15);
        expect(input.selectionEnd).toBe(21);

        await userEvent.keyboard('{backspace}');

        expect(cleanString(input.value)).toBe('31.12.YYYY');
        expect(input.selectionStart).toBe(8);
        expect(input.selectionEnd).toBe(12);

        // Press backspace to delete '12'
        for (let i = 0; i < 2; i++) {
            await userEvent.keyboard('{backspace}');
        }
        expect(cleanString(input.value)).toBe('31.MM.YYYY');
        expect(input.selectionStart).toBe(8);
        expect(input.selectionEnd).toBe(12);

        await userEvent.keyboard('{backspace}');
        expect(input.selectionStart).toBe(1);
        expect(input.selectionEnd).toBe(5);

        expect(cleanString(input.value)).toBe('31.MM.YYYY');
    });

    it('should allow continue entering value after backspacing', async () => {
        const value = dateTime({input: '2024-12-31'});
        const screen = await render(<DateField defaultValue={value} format="DD.MM.YYYY" />);
        const input = screen.getByRole('textbox').element() as HTMLInputElement;

        await userEvent.keyboard('{Tab}');
        await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');

        expect(cleanString(input.value)).toBe('31.12.2024');

        await userEvent.keyboard('{backspace}');
        expect(cleanString(input.value)).toBe('31.12.0202');

        await userEvent.keyboard('{backspace}');
        expect(cleanString(input.value)).toBe('31.12.0020');

        await userEvent.keyboard('25');
        expect(cleanString(input.value)).toBe('31.12.2025');
    });

    describe('format rendering', () => {
        it('renders two-digit year correctly for YY format', async () => {
            const value = dateTime({input: '2024-01-15T00:00:00'});
            const screen = await render(<DateField value={value} format="YY" />);

            const input = screen.getByRole('textbox').element() as HTMLInputElement;
            expect(cleanString(input.value)).toBe(value.format('YY'));
        });

        it('renders ordinal day token correctly for Do format', async () => {
            const value = dateTime({input: '2024-04-01T00:00:00'});
            const screen = await render(<DateField value={value} format="Do MMMM YYYY" />);

            const input = screen.getByRole('textbox').element() as HTMLInputElement;
            expect(cleanString(input.value)).toBe(value.format('Do MMMM YYYY'));
        });

        it('renders ordinal quarter token correctly for Qo format', async () => {
            const value = dateTime({input: '2024-05-01T00:00:00'});
            const screen = await render(<DateField value={value} format="Qo YYYY" />);

            const input = screen.getByRole('textbox').element() as HTMLInputElement;
            expect(cleanString(input.value)).toBe(value.format('Qo YYYY'));
        });

        it('keeps entered textual month during intermediate invalid state', async () => {
            const timeZone = 'Europe/Amsterdam';
            const screen = await render(
                <DateField
                    format="DD MMMM YYYY"
                    placeholderValue={dateTime({input: '2024-01-15', timeZone})}
                />,
            );

            await userEvent.keyboard('{Tab}');
            await userEvent.keyboard('31042024');

            const input = screen.getByRole('textbox').element() as HTMLInputElement;
            expect(cleanString(input.value)).toBe('31 April 2024');
        });
    });

    describe('hidden units', () => {
        const format = 'YYYY-MM-DD HH:mm:ss.SSS';
        const value = dateTime({input: '2024-06-15T12:34:56.123Z', timeZone: 'UTC'});

        it('preserves hidden seconds and milliseconds when editing minutes and leaving the field', async () => {
            const onUpdate = vi.fn();
            await render(<DateField defaultValue={value} format="HH:mm" onUpdate={onUpdate} />);

            await userEvent.keyboard('{Tab}{ArrowRight}{ArrowUp}{Tab}');

            expect(onUpdate).toHaveBeenCalledTimes(1);
            expect(onUpdate.mock.lastCall?.[0].valueOf()).toBe(value.add(1, 'minute').valueOf());
        });

        it('preserves hidden seconds and milliseconds from an explicit placeholder', async () => {
            const onUpdate = vi.fn();
            await render(<DateField placeholderValue={value} format="HH:mm" onUpdate={onUpdate} />);

            await userEvent.keyboard('{Tab}0905{Tab}');

            expect(onUpdate.mock.lastCall?.[0].format(format)).toBe('2024-06-15 09:05:56.123');
        });

        it('keeps the placeholder day and time when entering a month', async () => {
            const onUpdate = vi.fn();
            await render(
                <DateField placeholderValue={value} format="MM.YYYY" onUpdate={onUpdate} />,
            );

            await userEvent.keyboard('{Tab}122026{Tab}');

            expect(onUpdate.mock.lastCall?.[0].format(format)).toBe('2026-12-15 12:34:56.123');
        });

        it.each([
            ['MM.YYYY', '122026', '2026-12-01 00:00:00.000'],
            ['YYYY', '2026', '2026-01-01 00:00:00.000'],
            ['HH:mm', '0905', '2025-06-15 09:05:00.000'],
        ])('rounds the generated placeholder for %s', async (fieldFormat, keys, expected) => {
            vi.setSystemTime(new Date('2025-06-15T12:34:56.123Z'));
            try {
                const onUpdate = vi.fn();
                await render(<DateField timeZone="UTC" format={fieldFormat} onUpdate={onUpdate} />);
                await userEvent.keyboard(`{Tab}${keys}{Tab}`);
                expect(onUpdate.mock.lastCall?.[0].timeZone('UTC').format(format)).toBe(expected);
            } finally {
                vi.useRealTimers();
            }
        });
    });

    describe('invalid date', () => {
        it('should allow to enter 31 april and constrains the date on blur', async () => {
            const onUpdate = vi.fn();
            const timeZone = 'Europe/Amsterdam';
            const screen = await render(
                <DateField
                    format="DD.MM.YYYY"
                    placeholderValue={dateTime({input: '2024-04-15'}).timeZone(timeZone, true)}
                    onUpdate={onUpdate}
                />,
            );
            await userEvent.keyboard('{Tab}');
            await userEvent.keyboard('31042024');

            const input = screen.getByRole('textbox').element() as HTMLInputElement;

            expect(onUpdate).not.toHaveBeenCalled();
            expect(cleanString(input.value)).toBe('31.04.2024');

            await userEvent.keyboard('{Tab}');

            expect(onUpdate).toHaveBeenCalledWith(
                dateTime({input: '2024-04-30'}).timeZone(timeZone, true),
            );
            expect(cleanString(input.value)).toBe('30.04.2024');
        });

        it('should allow to enter 2am during a forward DST transition', async () => {
            const onUpdate = vi.fn();
            const timeZone = 'Europe/Amsterdam';
            const screen = await render(
                <DateField
                    format="DD.MM.YYYY HH:mm"
                    placeholderValue={dateTime({input: '2024-03-31T00:00', timeZone})}
                    onUpdate={onUpdate}
                />,
            );
            await userEvent.keyboard('{Tab}');
            await userEvent.keyboard('310320240200');

            const input = screen.getByRole('textbox').element() as HTMLInputElement;

            expect(onUpdate).not.toHaveBeenCalled();
            expect(cleanString(input.value)).toBe('31.03.2024 02:00');

            await userEvent.keyboard('{Tab}');

            expect(onUpdate).toHaveBeenCalledWith(dateTime({input: '2024-03-31T01:00Z', timeZone}));
            expect(cleanString(input.value)).toBe('31.03.2024 03:00');
        });
    });
});
