import {block} from '../../utils/cn';
import type {TimeSelectionView} from '../TimeSelection';
import {getColumns} from '../TimeSelection/utils';
import type {TimeSelectionColumn} from '../TimeSelection/utils';

export const b = block('time-panel');

export const DEFAULT_VIEWS: TimeSelectionView[] = ['hours', 'minutes'];

const FORMAT_TOKENS: Record<TimeSelectionColumn, string> = {
    hours: 'HH',
    meridiem: 'A',
    milliseconds: 'SSS',
    minutes: 'mm',
    seconds: 'ss',
};

function getSeparator(column: TimeSelectionColumn) {
    switch (column) {
        case 'milliseconds':
            return '.';
        case 'meridiem':
            return ' ';
        default:
            return ':';
    }
}

/** The format of the field with the units of the columns, in their order */
export function getTimeFormat(views: TimeSelectionView[], ampm: boolean) {
    let format = '';
    for (const column of getColumns(views, ampm)) {
        const token = column === 'hours' && ampm ? 'hh' : FORMAT_TOKENS[column];
        format += format ? getSeparator(column) + token : token;
    }
    return format;
}

export function getLastColumn(views: TimeSelectionView[], ampm: boolean) {
    return getColumns(views, ampm).at(-1);
}
