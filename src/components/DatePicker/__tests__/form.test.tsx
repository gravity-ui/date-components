import React from 'react';

import {dateTime} from '@gravity-ui/date-utils';
import type {DateTime} from '@gravity-ui/date-utils';
import {describe, expect, it, vitest} from 'vitest';
import {userEvent} from 'vitest/browser';

import {render} from '#test-utils/utils';

import {DatePicker} from '../DatePicker';

async function renderControlledForm(format: string, initialIso: string) {
    const onUpdate = vitest.fn();
    const onBlur = vitest.fn();

    function TestForm() {
        const [value, setValue] = React.useState<DateTime | null>(() =>
            dateTime({input: initialIso, timeZone: 'UTC'}),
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
                    format={format}
                    timeZone="UTC"
                    value={value}
                    disabled={disabled}
                    onBlur={onBlur}
                    onUpdate={(next) => {
                        onUpdate(next);
                        setValue(next);
                    }}
                />
                <button type="submit">submit</button>
                <output>{value?.toISOString()}</output>
            </form>
        );
    }

    const screen = await render(
        <React.Fragment>
            <TestForm />
            <input aria-label="Outside" />
        </React.Fragment>,
    );
    return {
        combobox: screen.getByRole('combobox'),
        output: screen.getByRole('status'),
        outside: screen.getByRole('textbox', {name: 'Outside'}),
        onUpdate,
        onBlur,
    };
}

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

    it.each([
        ['DD.MM.YYYY HH:mm', '2028-02-29T23:59:59.000Z'],
        ['DD.MM.YYYY HH:mm:ss', '2028-02-29T23:59:59.123Z'],
    ])('preserves hidden precision on blur without editing (%s)', async (format, initialIso) => {
        const {combobox, output, outside, onUpdate, onBlur} = await renderControlledForm(
            format,
            initialIso,
        );
        await userEvent.tab();
        expect(combobox).toHaveFocus();
        await userEvent.click(outside);

        await expect.poll(() => onBlur).toHaveBeenCalled();
        expect(output).toHaveTextContent(initialIso);
        expect(onUpdate).not.toHaveBeenCalled();
    });

    it('keeps the edited date when Enter disables the focused picker', async () => {
        const {combobox, output, onUpdate, onBlur} = await renderControlledForm(
            'DD.MM.YYYY HH:mm',
            '2028-02-29T23:59:59.000Z',
        );
        await userEvent.tab();
        await userEvent.keyboard('17122026');

        const editedIso = '2026-12-17T23:59:00.000Z';
        await expect.element(output).toHaveTextContent(editedIso);
        expect(combobox).toHaveFocus();
        onUpdate.mockClear();
        await userEvent.keyboard('{Enter}');

        await expect.element(combobox).toBeDisabled();
        await expect.poll(() => onBlur).toHaveBeenCalled();
        expect(output).toHaveTextContent(editedIso);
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
