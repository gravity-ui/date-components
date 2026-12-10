import React from 'react';

import {dateTime} from '@gravity-ui/date-utils';
import {Dialog} from '@gravity-ui/uikit';
import {describe, expect, it} from 'vitest';
import {userEvent} from 'vitest/browser';

import {render} from '#test-utils/utils';

import {cleanString} from '../../DateField/utils';
import {DatePicker} from '../DatePicker';

function TestDatePicker() {
    const [open, setOpen] = React.useState(true);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Dialog.Body>
                <div>Dialog content</div>
                <DatePicker disableFocusTrap />
            </Dialog.Body>
        </Dialog>
    );
}

describe('DatePicker', () => {
    it('selects the value on the first click after programmatic focus', async () => {
        const value = dateTime({input: '2024-12-31'});
        const screen = await render(
            <DatePicker defaultValue={value} format="DD.MM.YYYY" selectAllOnFirstClick />,
        );
        const combobox = screen.getByRole('combobox');
        const input = combobox.element();
        if (!(input instanceof HTMLInputElement)) {
            throw new Error('Expected a date input');
        }

        input.focus();
        await expect.element(combobox).toHaveFocus();
        await combobox.click();

        await expect
            .poll(() =>
                cleanString(input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0)),
            )
            .toBe('31.12.2024');
    });

    it('closes its popup on Escape from the group inside Dialog when focus trap is disabled', async () => {
        const screen = await render(<TestDatePicker />);
        // Dialog moves focus to its content once the opening transition ends
        await expect.element(screen.getByRole('dialog')).toHaveFocus();

        const combobox = screen.getByRole('combobox');
        const calendarButton = screen.getByRole('button', {name: 'Calendar'});
        combobox.element().focus();
        await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
        expect(combobox).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByRole('grid')).toBeInTheDocument();

        calendarButton.element().focus();
        await userEvent.keyboard('{Escape}');

        await expect.poll(() => screen.getByRole('grid')).not.toBeInTheDocument();
        expect(combobox).toHaveAttribute('aria-expanded', 'false');
        expect(screen.getByText('Dialog content')).toBeInTheDocument();
    });
});
