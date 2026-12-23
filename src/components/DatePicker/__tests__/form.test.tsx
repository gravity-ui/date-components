import React from 'react';

import {dateTime} from '@gravity-ui/date-utils';
import type {DateTime} from '@gravity-ui/date-utils';
import {describe, expect, it, vitest} from 'vitest';
import {userEvent} from 'vitest/browser';

import {render} from '#test-utils/utils';

import {cleanString} from '../../DateField/utils';
import {DatePicker} from '../DatePicker';

describe('DatePicker: form', async () => {
    it('should submit empty value by default', async () => {
        let value;
        const onSubmit = vitest.fn((e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            value = [...formData.entries()];
        });
        const screen = await render(
            <form onSubmit={onSubmit}>
                <DatePicker name="date-field" />
                <button type="submit">submit</button>
            </form>,
        );
        await userEvent.click(screen.getByRole('button', {name: 'submit'}));
        expect(onSubmit).toHaveBeenCalledTimes(1);
        expect(value).toEqual([['date-field', '']]);
    });

    it('should submit default value', async () => {
        let value;
        const onSubmit = vitest.fn((e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            value = [...formData.entries()];
        });

        const date = dateTime({input: '2020-01-01T00:00:00Z'});
        const screen = await render(
            <form onSubmit={onSubmit}>
                <DatePicker name="date-field" defaultValue={date} />
                <button type="submit">submit</button>
            </form>,
        );
        await userEvent.click(screen.getByRole('button', {name: 'submit'}));
        expect(onSubmit).toHaveBeenCalledTimes(1);
        expect(value).toEqual([['date-field', '2020-01-01T00:00:00.000Z']]);
    });

    it('should submit controlled value', async () => {
        let value;
        const onSubmit = vitest.fn((e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            value = [...formData.entries()];
        });
        const date = dateTime({input: '2020-01-01T00:00:00Z'});
        const screen = await render(
            <form onSubmit={onSubmit}>
                <DatePicker name="date-field" value={date} />
                <button type="submit">submit</button>
            </form>,
        );
        await userEvent.click(screen.getByRole('button', {name: 'submit'}));
        expect(onSubmit).toHaveBeenCalledTimes(1);
        expect(value).toEqual([['date-field', '2020-01-01T00:00:00.000Z']]);
    });

    it.each(['valid', 'invalid'])('keeps edits on submit (%s on focus)', async (state) => {
        const onUpdate = vitest.fn();
        function Test() {
            const [value, setValue] = React.useState<DateTime | null>(() =>
                dateTime({input: '2028-02-29T23:59:59Z', timeZone: 'UTC'}),
            );
            const [disabled, setDisabled] = React.useState(false);
            return (
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        setDisabled(true);
                    }}
                >
                    <DatePicker
                        format="DD.MM.YYYY HH:mm"
                        timeZone="UTC"
                        value={value}
                        disabled={disabled}
                        onUpdate={(date) => {
                            onUpdate(date);
                            setValue(date);
                        }}
                    />
                    <button type="submit">Save</button>
                    <output>{value?.toISOString()}</output>
                </form>
            );
        }

        const screen = await render(<Test />);
        const picker = screen.getByRole('combobox');
        const output = screen.getByRole('status');
        await userEvent.tab();
        if (state === 'invalid') {
            await userEvent.keyboard('31042026');
            await userEvent.tab();
            await userEvent.tab({shift: true});
        }
        expect(picker).toHaveFocus();
        expect(cleanString((picker.element() as HTMLInputElement).value)).toBe(
            state === 'invalid' ? '31.04.2026 23:59' : '29.02.2028 23:59',
        );

        await userEvent.keyboard('17122026');
        expect(picker).toHaveFocus();
        expect(output.element().textContent).toMatch(/^2026-12-17T23:59:/);
        onUpdate.mockClear();

        await userEvent.keyboard('{Enter}');

        await expect.element(picker).toBeDisabled();
        expect(onUpdate).not.toHaveBeenCalled();
        expect(output).toHaveTextContent('2026-12-17T23:59:00.000Z');
    });

    it('does not emit an update on blur when the format hides seconds', async () => {
        const onUpdate = vitest.fn();
        const screen = await render(
            <React.Fragment>
                <DatePicker
                    format="DD.MM.YYYY HH:mm"
                    timeZone="UTC"
                    value={dateTime({input: '2028-02-29T23:59:59Z', timeZone: 'UTC'})}
                    onUpdate={onUpdate}
                />
                <button type="button">Outside</button>
            </React.Fragment>,
        );
        const picker = screen.getByRole('combobox');
        await userEvent.keyboard('{Tab}');
        expect(picker).toHaveFocus();
        await screen.getByRole('button', {name: 'Outside'}).click();

        expect(picker).not.toHaveFocus();
        expect(onUpdate).not.toHaveBeenCalled();
    });

    it('supports form reset', async () => {
        function Test() {
            const [value, setValue] = React.useState<DateTime | null>(
                dateTime({input: '2020-01-01T00:00:00Z'}),
            );
            return (
                <form>
                    <DatePicker name="date-field" value={value} onUpdate={setValue} />
                    <input type="reset" data-qa="reset" />
                </form>
            );
        }

        const screen = await render(<Test />);
        const inputs = document.querySelectorAll('[name=date-field]');
        expect(inputs.length).toBe(1);
        expect(inputs[0]).toHaveValue('2020-01-01T00:00:00.000Z');

        await userEvent.tab();
        await userEvent.keyboard('{ArrowUp}');

        expect(inputs[0]).toHaveValue('2020-02-01T00:00:00.000Z');

        const button = screen.getByTestId('reset');
        await userEvent.click(button);
        expect(inputs[0]).toHaveValue('2020-01-01T00:00:00.000Z');
    });
});
