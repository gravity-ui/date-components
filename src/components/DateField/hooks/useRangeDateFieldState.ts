import React from 'react';

import type {DateTime} from '@gravity-ui/date-utils';
import {useControlledState, useLang} from '@gravity-ui/uikit';

import type {DateFieldBase} from '../../types/datePicker';
import type {RangeValue} from '../../types/inputs';
import {createPlaceholderRangeValue, isInvalid} from '../../utils/dates';
import {useDefaultTimeZone} from '../../utils/useDefaultTimeZone';
import {IncompleteDate} from '../IncompleteDate.js';
import type {FormatSection} from '../types';
import {
    addSegment,
    adjustDateToFormat,
    getEditableSections,
    getFormatInfo,
    isEditableSectionType,
    parseDateFromString,
    setSegment,
    toEditableSection,
    useFormatSections,
} from '../utils';

import type {DateFieldState} from './useBaseDateFieldState';
import {useBaseDateFieldState} from './useBaseDateFieldState';

export interface RangeDateFieldStateOptions extends DateFieldBase<RangeValue<DateTime>> {
    delimiter?: string;
}

const RANGE_FORMAT_DELIMITER = ' — ';

export type RangeDateFieldState = DateFieldState<RangeValue<DateTime>>;

export function useRangeDateFieldState(props: RangeDateFieldStateOptions): RangeDateFieldState {
    const [value, setRange] = useControlledState(
        props.value,
        props.defaultValue || null,
        props.onUpdate,
    );

    const inputTimeZone = useDefaultTimeZone(
        props.value?.start || props.defaultValue?.start || props.placeholderValue,
    );
    const timeZone = props.timeZone || inputTimeZone;

    const placeholder = React.useMemo(() => {
        if (props.placeholderValue) {
            return {start: props.placeholderValue, end: props.placeholderValue};
        }
        return createPlaceholderRangeValue({timeZone});
    }, [props.placeholderValue, timeZone]);

    const format = props.format || 'L';
    const delimiter = props.delimiter ?? RANGE_FORMAT_DELIMITER;
    const sections = useFormatSections(format);
    const formatInfo = React.useMemo(() => getFormatInfo(sections), [sections]);
    const allSegments = formatInfo.availableUnits;

    const commitRangeEdit = (range: RangeValue<DateTime>) => {
        // Compare before rounding so blur alone never changes a supplied range.
        if (value && range.start.isSame(value.start) && range.end.isSame(value.end)) {
            return;
        }

        // Compare at the displayed precision so hidden units cannot disqualify a boundary period.
        function roundEndpoint(date: DateTime, method: 'startOf' | 'endOf', limit?: DateTime) {
            const round = (v: DateTime) =>
                formatInfo.hasTime
                    ? adjustDateToFormat(v, formatInfo, method)
                    : v[method](formatInfo.minDateUnit);
            const rounded = round(date);
            return limit && rounded.isSame(round(limit.timeZone(timeZone))) ? limit : rounded;
        }

        const start = roundEndpoint(range.start, 'startOf', props.minValue);
        const end = roundEndpoint(range.end, 'endOf', props.maxValue);
        setRange({start: start.timeZone(inputTimeZone), end: end.timeZone(inputTimeZone)});
    };

    const [displayValue, setDisplayValue] = React.useState(() => {
        return {
            start: new IncompleteDate(value ? value.start.timeZone(timeZone) : null),
            end: new IncompleteDate(value ? value.end.timeZone(timeZone) : null),
        };
    });

    const [lastValue, setLastValue] = React.useState(value);
    const [lastTimezone, setLastTimezone] = React.useState(timeZone);
    if (
        (value &&
            (!lastValue ||
                !(value.start.isSame(lastValue.start) && value.end.isSame(lastValue.end)))) ||
        (value && lastTimezone !== timeZone) ||
        (value === null && lastValue !== null)
    ) {
        setLastValue(value);
        setLastTimezone(timeZone);
        setDisplayValue({
            start: new IncompleteDate(value ? value.start.timeZone(timeZone) : null),
            end: new IncompleteDate(value ? value.end.timeZone(timeZone) : null),
        });
    }

    const {lang} = useLang();
    const rangeValue = React.useMemo(() => {
        return {
            start: displayValue.start
                .toDateTime(value?.start.timeZone(timeZone) ?? placeholder.start, {
                    setDate: formatInfo.hasDate,
                    setTime: formatInfo.hasTime,
                })
                .locale(lang),
            end: displayValue.end
                .toDateTime(value?.end.timeZone(timeZone) ?? placeholder.end, {
                    setDate: formatInfo.hasDate,
                    setTime: formatInfo.hasTime,
                })
                .locale(lang),
        };
    }, [displayValue, value, placeholder, formatInfo, timeZone, lang]);

    const sectionsState = useSectionsState(sections, displayValue, rangeValue, delimiter);

    function setValue(newValue: RangeValue<DateTime> | RangeValue<IncompleteDate> | null) {
        if (props.disabled || props.readOnly) {
            return;
        }

        if (
            newValue === null ||
            (newValue.start instanceof IncompleteDate &&
                newValue.start.isCleared(allSegments) &&
                newValue.end instanceof IncompleteDate &&
                newValue.end.isCleared(allSegments))
        ) {
            setRange(null);
            setDisplayValue({start: new IncompleteDate(), end: new IncompleteDate()});
        } else if (
            newValue.start instanceof IncompleteDate &&
            newValue.end instanceof IncompleteDate
        ) {
            if (newValue.start.isComplete(allSegments) && newValue.end.isComplete(allSegments)) {
                const newRange = {
                    start: newValue.start.toDateTime(rangeValue.start, {
                        setDate: formatInfo.hasDate,
                        setTime: formatInfo.hasTime,
                    }),
                    end: newValue.end.toDateTime(rangeValue.end, {
                        setDate: formatInfo.hasDate,
                        setTime: formatInfo.hasTime,
                    }),
                };
                if (
                    newValue.start.validate(newRange.start, allSegments) &&
                    newValue.end.validate(newRange.end, allSegments)
                ) {
                    commitRangeEdit(newRange);
                }
            }
            setDisplayValue({start: newValue.start, end: newValue.end});
        } else if (
            !(newValue.start instanceof IncompleteDate) &&
            !(newValue.end instanceof IncompleteDate)
        ) {
            // Form resets restore the supplied timestamps, not the displayed interval.
            if (!value || !value.start.isSame(newValue.start) || !value.end.isSame(newValue.end)) {
                setRange({
                    start: newValue.start.timeZone(inputTimeZone),
                    end: newValue.end.timeZone(inputTimeZone),
                });
            }
        }
    }

    function setSection(sectionIndex: number, amount: number) {
        const portion = sectionIndex <= sections.length ? 'start' : 'end';
        const section = sectionsState.editableSections[sectionIndex];
        setValue({
            ...displayValue,
            [portion]: setSegment(section, displayValue[portion], amount, rangeValue[portion]),
        });
    }

    function adjustSection(sectionIndex: number, amount: number) {
        const section = sectionsState.editableSections[sectionIndex];
        const portion = sectionIndex <= sections.length ? 'start' : 'end';
        if (section) {
            setValue({
                ...displayValue,
                [portion]: addSegment(section, displayValue[portion], amount, rangeValue[portion]),
            });
        }
    }

    function clearSection(sectionIndex: number) {
        const section = sectionsState.editableSections[sectionIndex];
        const portion = sectionIndex <= sections.length ? 'start' : 'end';
        if (section && isEditableSectionType(section.type)) {
            setValue({
                ...displayValue,
                [portion]: displayValue[portion].clear(section.type),
            });
        }
    }

    function setValueFromString(str: string) {
        const [startDate = '', endDate = ''] = str.split(delimiter);
        const parseDate = props.parseDateFromString ?? parseDateFromString;
        const start = parseDate(startDate, format, timeZone);
        const end = parseDate(endDate, format, timeZone);
        if (start.isValid() && end.isValid()) {
            commitRangeEdit({start, end});
            return true;
        }
        return false;
    }

    function confirmPlaceholder() {
        if (props.disabled || props.readOnly) {
            return;
        }

        // If the display value is complete but invalid, we need to constrain it and emit onChange on blur.
        if (
            displayValue.start.isComplete(allSegments) &&
            displayValue.end.isComplete(allSegments)
        ) {
            commitRangeEdit(rangeValue);
        }
    }

    const validationState =
        props.validationState ||
        (isInvalid(value?.start, props.minValue, props.maxValue) ? 'invalid' : undefined) ||
        (isInvalid(value?.end, props.minValue, props.maxValue) ? 'invalid' : undefined) ||
        (value && !isValidRange(value) ? 'invalid' : undefined) ||
        (value && props.isDateUnavailable?.(value.start) ? 'invalid' : undefined) ||
        (value && props.isDateUnavailable?.(value.end) ? 'invalid' : undefined);

    return useBaseDateFieldState<RangeValue<DateTime>, RangeValue<IncompleteDate>>({
        value,
        displayValue: rangeValue,
        validationState,
        editableSections: sectionsState.editableSections,
        formatInfo,
        readOnly: props.readOnly,
        disabled: props.disabled,
        isEmpty:
            displayValue.start.isCleared(allSegments) && displayValue.end.isCleared(allSegments),
        setValue,
        adjustSection,
        setSection,
        clearSection,
        setValueFromString,
        confirmPlaceholder,
    });
}

function useSectionsState(
    sections: FormatSection[],
    value: RangeValue<IncompleteDate>,
    placeholder: RangeValue<DateTime>,
    delimiter: string,
) {
    const [state, setState] = React.useState(() => {
        return {
            value,
            sections,
            placeholder,
            delimiter,
            editableSections: getRangeEditableSections(sections, value, placeholder, delimiter),
        };
    });

    if (
        sections !== state.sections ||
        value !== state.value ||
        !(
            placeholder.start.isSame(state.placeholder.start) &&
            placeholder.end.isSame(state.placeholder.end)
        ) ||
        delimiter !== state.delimiter
    ) {
        setState({
            value,
            sections,
            placeholder,
            delimiter,
            editableSections: getRangeEditableSections(sections, value, placeholder, delimiter),
        });
    }

    return state;
}

function getRangeEditableSections(
    sections: FormatSection[],
    value: RangeValue<IncompleteDate>,
    placeholder: RangeValue<DateTime>,
    delimiter: string,
) {
    const start = getEditableSections(sections, value.start, placeholder.start);
    const end = getEditableSections(sections, value.end, placeholder.end);

    const delimiterSection = toEditableSection(
        {
            type: 'literal',
            contentType: 'letter',
            format: delimiter,
            placeholder: delimiter,
            hasLeadingZeros: false,
        },
        value.start,
        placeholder.start,
    );

    const editableSections = [...start, delimiterSection, ...end];

    return editableSections;
}

function isValidRange({start, end}: RangeValue<DateTime>): boolean {
    return start.isValid() && end.isValid() && (start.isSame(end) || start.isBefore(end));
}
