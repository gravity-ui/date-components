import {dateTime} from '@gravity-ui/date-utils';
import {describe, expect, it, vi} from 'vitest';
import {userEvent} from 'vitest/browser';

import {render} from '#test-utils/utils';

import {cleanString} from '../../DateField/utils.js';
import {RangeDatePicker} from '../../RangeDatePicker';
import {isMac} from '../../utils/constants.js';
import {RangeDateField} from '../RangeDateField';

describe('RangeDateField', () => {
    function getSelectAllShortcut() {
        return isMac ? '{Meta>}a{/Meta}' : '{Control>}a{/Control}';
    }

    it('should display the correct placeholder for empty and focused states', async () => {
        const screen = await render(
            <RangeDateField placeholder="Select date range" format="DD.MM.YYYY" />,
        );
        const input = screen.getByRole('textbox').first().element() as HTMLInputElement;

        expect(input.placeholder).toBe('Select date range');
        expect(input.value).toBe('');

        await userEvent.keyboard('{Tab}');

        expect(cleanString(input.value)).toBe('DD.MM.YYYY — DD.MM.YYYY');

        await userEvent.click(screen.container);
        expect(input.value).toBe('');
    });

    it('should display the correct placeholder for changed states', async () => {
        const screen = await render(
            <RangeDateField
                placeholder="Select date range"
                format="DD.MM.YYYY"
                placeholderValue={dateTime({input: '2024-12-31'})}
            />,
        );
        const input = screen.getByRole('textbox').first().element() as HTMLInputElement;

        expect(input.placeholder).toBe('Select date range');
        expect(input.value).toBe('');

        await userEvent.keyboard('{Tab}');

        expect(cleanString(input.value)).toBe('DD.MM.YYYY — DD.MM.YYYY');

        await userEvent.keyboard('{ArrowUp}');

        expect(cleanString(input.value)).toBe('31.MM.YYYY — DD.MM.YYYY');

        await userEvent.click(screen.container);

        expect(cleanString(input.value)).toBe('31.MM.YYYY — DD.MM.YYYY');
    });

    it('should display the correct range', async () => {
        const timeZone = 'Israel';
        const screen = await render(
            <RangeDateField
                format="DD.MM.YYYY"
                placeholderValue={dateTime({input: '2024-01-12T00:00:00', timeZone})}
                timeZone={timeZone}
                value={{
                    start: dateTime({input: '2024-01-20T12:30:00', timeZone}),
                    end: dateTime({input: '2024-01-24T12:00:00', timeZone}),
                }}
            />,
        );

        const input = screen.getByRole('textbox').first().element() as HTMLInputElement;
        expect(cleanString(input.value)).toBe('20.01.2024 — 24.01.2024');
    });

    it('should navigate through the range and change sections', async () => {
        const timeZone = 'Israel';
        const screen = await render(
            <RangeDateField
                format="DD.MM.YYYY"
                placeholderValue={dateTime({input: '2024-01-12T00:00:00'}).timeZone(timeZone, true)}
                timeZone={timeZone}
            />,
        );
        const input = screen.getByRole('textbox').first().element() as HTMLInputElement;

        expect(cleanString(input.value)).toBe('DD.MM.YYYY — DD.MM.YYYY');

        await userEvent.keyboard('{Tab}');
        await userEvent.keyboard('{ArrowUp}{ArrowRight}{PageUp}{PageUp}');
        await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowUp}');

        expect(cleanString(input.value)).toBe('12.03.YYYY — DD.01.YYYY');
    });

    it('should call onUpdate only if the entire value is valid', async () => {
        const onUpdateSpy = vi.fn();
        const timeZone = 'Israel';
        const screen = await render(
            <RangeDateField format="DD.MM.YYYY" timeZone={timeZone} onUpdate={onUpdateSpy} />,
        );
        const input = screen.getByRole('textbox').first().element() as HTMLInputElement;

        await userEvent.keyboard('{Tab}');
        await userEvent.keyboard('3104202431042024');

        expect(onUpdateSpy).not.toHaveBeenCalled();
        expect(cleanString(input.value)).toBe('31.04.2024 — 31.04.2024');

        await userEvent.keyboard('{Tab}');

        expect(onUpdateSpy).toHaveBeenCalledWith({
            start: dateTime({input: '2024-04-30T00:00:00+03:00'}),
            end: dateTime({input: '2024-04-30T23:59:59.999+03:00'}),
        });
    });

    it('should set a range from the string', async () => {
        const screen = await render(
            <div>
                <RangeDateField
                    aria-label="target"
                    format="DD.MM.YYYY"
                    placeholderValue={dateTime({input: '2024-01-12T00:00:00'})}
                />
                <input type="text" defaultValue="31.01.2024 — 29.02.2024" aria-label="source" />
            </div>,
        );
        const input = screen.getByLabelText('target').element() as HTMLInputElement;
        const source = screen.getByLabelText('source').element() as HTMLInputElement;

        await userEvent.click(source);
        await userEvent.keyboard(getSelectAllShortcut());
        await userEvent.copy();
        await userEvent.click(input);
        await userEvent.paste();

        expect(cleanString(input.value)).toBe('31.01.2024 — 29.02.2024');
    });

    it('should call custom parseDateFromString when provided for range dates', async () => {
        const customParser = vi
            .fn()
            .mockReturnValueOnce(dateTime({input: '2024-01-15T00:00:00Z'}))
            .mockReturnValueOnce(dateTime({input: '2024-01-20T00:00:00Z'}));
        const screen = await render(
            <div>
                <RangeDateField
                    aria-label="target"
                    format="DD.MM.YYYY"
                    parseDateFromString={customParser}
                />
                <input type="text" defaultValue="15.01.2024 — 20.01.2024" aria-label="source" />
            </div>,
        );
        const input = screen.getByLabelText('target').element() as HTMLInputElement;
        const source = screen.getByLabelText('source').element() as HTMLInputElement;

        await userEvent.click(source);
        await userEvent.keyboard(getSelectAllShortcut());
        await userEvent.copy();
        await userEvent.click(input);
        await userEvent.paste();

        expect(cleanString(input.value)).toBe('15.01.2024 — 20.01.2024');
        expect(customParser).toHaveBeenCalledTimes(2);
        expect(customParser).toHaveBeenNthCalledWith(1, '15.01.2024', 'DD.MM.YYYY', 'default');
        expect(customParser).toHaveBeenNthCalledWith(2, '20.01.2024', 'DD.MM.YYYY', 'default');
    });

    it('should clear the section or the entire range', async () => {
        const screen = await render(
            <RangeDateField
                format="DD.MM.YYYY"
                defaultValue={{
                    start: dateTime({input: '2024-01-20T12:30:00'}),
                    end: dateTime({input: '2024-01-24T12:00:00'}),
                }}
                placeholderValue={dateTime({input: '2024-01-12T00:00:00'})}
            />,
        );
        const input = screen.getByRole('textbox').element() as HTMLInputElement;

        expect(cleanString(input.value)).toBe('20.01.2024 — 24.01.2024');

        await userEvent.keyboard('{Tab}');
        await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}');
        await userEvent.keyboard('{Backspace}');

        expect(cleanString(input.value)).toBe('20.01.2024 — 24.MM.2024');

        await userEvent.keyboard(getSelectAllShortcut());
        await userEvent.keyboard('{Backspace}');

        expect(cleanString(input.value)).toBe('DD.MM.YYYY — DD.MM.YYYY');
    });

    it('does not round an untouched range on blur', async () => {
        const value = dateTime({input: '2024-06-15T12:34:56.123Z', timeZone: 'UTC'});
        const onUpdate = vi.fn();
        const screen = await render(
            <div>
                <RangeDateField
                    value={{start: value, end: value.add(1, 'day')}}
                    format="HH:mm"
                    onUpdate={onUpdate}
                />
                <button type="button">Outside</button>
            </div>,
        );
        const input = screen.getByRole('textbox');

        await userEvent.tab();
        expect(input).toHaveFocus();

        await userEvent.tab();
        expect(input).not.toHaveFocus();
        expect(onUpdate).not.toHaveBeenCalled();
    });

    describe('range precision', () => {
        const format = 'YYYY-MM-DD HH:mm:ss.SSS';
        const value = dateTime({input: '2024-06-15T12:34:56.123Z', timeZone: 'UTC'});

        it('rounds both endpoints when entering a range with an explicit placeholder', async () => {
            const onUpdate = vi.fn();
            await render(
                <RangeDateField placeholderValue={value} format="HH:mm" onUpdate={onUpdate} />,
            );

            await userEvent.keyboard('{Tab}12341345{Tab}');

            const range = onUpdate.mock.lastCall?.[0];
            expect(range.start.format(format)).toBe('2024-06-15 12:34:00.000');
            expect(range.end.format(format)).toBe('2024-06-15 13:45:59.999');
        });

        it('keeps minute boundaries for an automatically generated range placeholder', async () => {
            const onUpdate = vi.fn();
            await render(<RangeDateField format="HH:mm" onUpdate={onUpdate} />);

            await userEvent.keyboard('{Tab}12341345{Tab}');

            const range = onUpdate.mock.lastCall?.[0];
            expect(range.start.format('HH:mm:ss.SSS')).toBe('12:34:00.000');
            expect(range.end.format('HH:mm:ss.SSS')).toBe('13:45:59.999');
        });

        describe.each([
            ['RangeDateField', RangeDateField],
            ['RangeDatePicker', RangeDatePicker],
        ] as const)('%s limits', (_, Component) => {
            it.each([
                ['HH:mm', '{ArrowRight}', 'minute'],
                ['DD.MM.YYYY', '', 'day'],
            ] as const)('stops %s rounding at both limits', async (fieldFormat, navigate, unit) => {
                const onUpdate = vi.fn();
                const minValue = value.add(1, unit).subtract(10, 'second');
                const end = value.add(3, unit);
                const maxValue = end.add(1, 'second');
                await render(
                    <Component
                        defaultValue={{start: value, end}}
                        format={fieldFormat}
                        minValue={minValue}
                        maxValue={maxValue}
                        onUpdate={onUpdate}
                    />,
                );
                await userEvent.keyboard(`{Tab}${navigate}{ArrowUp}{Tab}`);
                expect(onUpdate).toHaveBeenCalledTimes(1);
                const range = onUpdate.mock.lastCall?.[0];
                expect(range.start.valueOf()).toBe(minValue.valueOf());
                expect(range.end.valueOf()).toBe(maxValue.valueOf());
                expect(document.querySelector('input[aria-invalid="true"]')).toBeNull();
            });

            it.each([
                ['MM.YY', '11261226', '2026-11-10T00:00', '2026-12-15T00:00'],
                ['YYYY', '20262027', '2026-11-10T00:00', '2027-01-15T00:00'],
                ['DD.MM.YYYY', '1011202615122026', '2026-11-10T14:00', '2026-12-15T10:00'],
                ['HH', '1213', '2024-06-15T12:45', '2024-06-15T13:15'],
                ['HH:mm', '12341345', '2024-06-15T12:34:58', '2024-06-15T13:45:10'],
            ])(
                'uses the displayed %s periods rather than hidden placeholder units',
                async (fieldFormat, keys, min, max) => {
                    const onUpdate = vi.fn();
                    const minValue = dateTime({input: min + 'Z', timeZone: 'UTC'});
                    const maxValue = dateTime({input: max + 'Z', timeZone: 'UTC'});
                    await render(
                        <Component
                            placeholderValue={value}
                            format={fieldFormat}
                            minValue={minValue}
                            maxValue={maxValue}
                            onUpdate={onUpdate}
                        />,
                    );
                    await userEvent.keyboard(`{Tab}${keys}{Tab}`);
                    const range = onUpdate.mock.lastCall?.[0];
                    expect(range.start.valueOf()).toBe(minValue.valueOf());
                    expect(range.end.valueOf()).toBe(maxValue.valueOf());
                    expect(document.querySelector('input[aria-invalid="true"]')).toBeNull();
                },
            );

            it('keeps months outside the limits invalid', async () => {
                const onUpdate = vi.fn();
                await render(
                    <Component
                        format="MM.YY"
                        timeZone="UTC"
                        minValue={dateTime({input: '2026-11-10T00:00Z'})}
                        maxValue={dateTime({input: '2026-12-15T00:00Z'})}
                        onUpdate={onUpdate}
                    />,
                );
                await userEvent.keyboard('{Tab}10260127{Tab}');
                const range = onUpdate.mock.lastCall?.[0];
                expect(range.start.toISOString()).toBe('2026-10-01T00:00:00.000Z');
                expect(range.end.toISOString()).toBe('2027-01-31T23:59:59.999Z');
                expect(document.querySelector('input[aria-invalid="true"]')).not.toBeNull();
            });

            it.each(['start', 'end'])(
                'keeps an explicitly out-of-bounds %s invalid',
                async (endpoint) => {
                    const onUpdate = vi.fn();
                    const end = value.add(1, 'hour');
                    await render(
                        <Component
                            defaultValue={{start: value, end}}
                            format="HH:mm"
                            minValue={value}
                            maxValue={end}
                            onUpdate={onUpdate}
                        />,
                    );
                    await userEvent.keyboard(
                        endpoint === 'start'
                            ? '{Tab}{ArrowDown}{Tab}'
                            : '{Tab}{ArrowRight}{ArrowRight}{ArrowUp}{Tab}',
                    );
                    expect(onUpdate).toHaveBeenCalledTimes(1);
                    const range = onUpdate.mock.lastCall?.[0];
                    expect(range.start.valueOf()).toBe(
                        endpoint === 'start'
                            ? value.subtract(1, 'hour').startOf('minute').valueOf()
                            : value.valueOf(),
                    );
                    expect(range.end.valueOf()).toBe(
                        endpoint === 'end'
                            ? end.add(1, 'hour').endOf('minute').valueOf()
                            : end.valueOf(),
                    );
                    expect(document.querySelector('input[aria-invalid="true"]')).not.toBeNull();
                },
            );
        });

        it('rounds both dates to full days when editing one date', async () => {
            const onUpdate = vi.fn();
            await render(
                <RangeDateField
                    defaultValue={{start: value, end: value.add(3, 'day')}}
                    format="DD.MM.YYYY"
                    onUpdate={onUpdate}
                />,
            );
            await userEvent.keyboard('{Tab}{ArrowUp}{Tab}');
            expect(onUpdate).toHaveBeenCalledTimes(1);
            const range = onUpdate.mock.lastCall?.[0];
            expect(range.start.format(format)).toBe('2024-06-16 00:00:00.000');
            expect(range.end.format(format)).toBe('2024-06-18 23:59:59.999');
        });

        it('rounds both range endpoints when editing one month', async () => {
            const onUpdate = vi.fn();
            const end = value.add(3, 'month').add(456, 'millisecond');
            await render(
                <RangeDateField
                    defaultValue={{start: value, end}}
                    format="MM.YYYY HH:mm"
                    onUpdate={onUpdate}
                />,
            );

            await userEvent.keyboard('{Tab}{ArrowUp}{Tab}');

            expect(onUpdate).toHaveBeenCalledTimes(1);
            expect(onUpdate.mock.lastCall?.[0].start.format(format)).toBe(
                '2024-07-01 12:34:00.000',
            );
            expect(onUpdate.mock.lastCall?.[0].end.format(format)).toBe('2024-09-30 12:34:59.999');
        });

        it('renders milliseconds in both range endpoints', async () => {
            const screen = await render(
                <RangeDateField
                    defaultValue={{start: value, end: value.add(1, 'millisecond')}}
                    format={format}
                />,
            );
            const input = screen.getByRole('textbox').element() as HTMLInputElement;
            expect(cleanString(input.value)).toContain('56.123');
            expect(cleanString(input.value)).toContain('56.124');
        });

        it('keeps both range endpoints exact when editing milliseconds', async () => {
            const onUpdate = vi.fn();
            const screen = await render(
                <RangeDateField
                    defaultValue={{start: value, end: value.add(1, 'second')}}
                    format={format}
                    onUpdate={onUpdate}
                />,
            );
            await screen.getByRole('textbox').click();
            await userEvent.keyboard('{ArrowLeft}'.repeat(14));
            await userEvent.keyboard('{ArrowRight}'.repeat(6) + '007');
            expect(onUpdate.mock.lastCall?.[0].start.millisecond()).toBe(7);
            expect(onUpdate.mock.lastCall?.[0].end.millisecond()).toBe(123);
            await userEvent.keyboard(
                '{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}456',
            );
            expect(onUpdate.mock.lastCall?.[0].end.millisecond()).toBe(456);
        });

        it('rounds hidden milliseconds when editing range seconds', async () => {
            const onUpdate = vi.fn();
            await render(
                <RangeDateField
                    defaultValue={{start: value, end: value.add(1, 'second')}}
                    format="HH:mm:ss"
                    onUpdate={onUpdate}
                />,
            );
            await userEvent.keyboard('{Tab}{ArrowRight}{ArrowRight}{ArrowUp}');
            expect(onUpdate.mock.lastCall?.[0].start.millisecond()).toBe(0);
            expect(onUpdate.mock.lastCall?.[0].end.millisecond()).toBe(999);
        });
    });

    describe('invalid date', () => {
        it('should allow to enter 31 april - 31 april and constrains the range on blur', async () => {
            const onUpdate = vi.fn();
            const timeZone = 'Europe/Amsterdam';
            await render(
                <RangeDateField
                    format="DD.MM.YYYY"
                    placeholderValue={dateTime({input: '2024-04-15'}).timeZone(timeZone, true)}
                    onUpdate={onUpdate}
                />,
            );
            await userEvent.keyboard('{Tab}');
            await userEvent.keyboard('3104202431042024');

            expect(onUpdate).not.toHaveBeenCalled();

            await userEvent.keyboard('{Tab}');

            const expectedStart = dateTime({input: '2024-04-30'}).timeZone(timeZone, true);
            expect(onUpdate).toHaveBeenCalledWith({
                start: expectedStart.startOf('day'),
                end: expectedStart.endOf('day'),
            });
        });
    });
});
