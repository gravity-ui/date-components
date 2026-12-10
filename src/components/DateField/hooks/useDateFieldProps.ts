import React from 'react';

import type {DateTime} from '@gravity-ui/date-utils';
import {useFocusWithin} from '@gravity-ui/uikit';
import type {TextInputProps} from '@gravity-ui/uikit';

import type {
    AccessibilityProps,
    DateFieldBase,
    TextInputProps as DateFieldTextInputProps,
    DomProps,
    FocusableProps,
    InputDOMProps,
    KeyboardEvents,
    StyleProps,
    TextInputExtendProps,
} from '../../types';
import {CtrlCmd} from '../../utils/constants.js';
import {filterDOMProps} from '../../utils/filterDOMProps.js';
import type {DateFieldSection} from '../types';
import {cleanString} from '../utils';

import type {DateFieldState} from './useBaseDateFieldState';
import {useFocusManager} from './useFocusManager';

export interface DateFieldProps<T = DateTime>
    extends
        DateFieldBase<T>,
        DateFieldTextInputProps,
        TextInputExtendProps,
        DomProps,
        InputDOMProps,
        FocusableProps,
        KeyboardEvents,
        StyleProps,
        AccessibilityProps {
    selectAllOnFirstClick?: boolean;
}

export function useDateFieldProps<T = DateTime>(
    state: DateFieldState<T>,
    props: DateFieldProps<T>,
): {groupProps: React.HTMLAttributes<unknown>; inputProps: TextInputProps} {
    const inputRef = React.useRef<HTMLInputElement>(null);

    const [, setInnerState] = React.useState({});

    const enteredKeys = React.useRef('');
    const focusingWithMouse = React.useRef(false);
    const hasClicked = React.useRef(false);

    const focusManager = useFocusManager({sections: state.sections});

    const {text, positions} = React.useMemo(() => prepareState(state.sections), [state.sections]);

    React.useLayoutEffect(() => {
        const inputElement = inputRef.current;
        if (!inputElement) {
            return;
        }

        if (focusManager.selectedSectionIndexes === null) {
            if (inputElement.scrollLeft) {
                // Ensure that input content is not marked as selected.
                // setting selection range to 0 causes issues in Safari.
                // https://bugs.webkit.org/show_bug.cgi?id=224425
                inputElement.scrollLeft = 0;
            }
            return;
        }

        const firstSelectedSection = positions[focusManager.selectedSectionIndexes.startIndex];
        const lastSelectedSection = positions[focusManager.selectedSectionIndexes.endIndex];
        if (firstSelectedSection && lastSelectedSection) {
            const selectionStart = firstSelectedSection.start;
            const selectionEnd = lastSelectedSection.end;

            if (
                selectionStart !== inputElement.selectionStart ||
                selectionEnd !== inputElement.selectionEnd
            ) {
                inputElement.setSelectionRange(selectionStart, selectionEnd);
            }
        }
    });

    function syncSelectionFromDOM() {
        enteredKeys.current = '';
        const position = inputRef.current?.selectionStart ?? 0;
        const index = positions.findIndex((s) => s.end >= position);
        focusManager.focusSection(index === -1 ? 0 : index);
        setInnerState({});
    }

    const inputMode = React.useMemo(() => {
        if (!focusManager.selectedSectionIndexes) {
            return 'text';
        }

        const activeSection = state.sections[focusManager.selectedSectionIndexes.startIndex];
        if (!activeSection || activeSection.contentType === 'letter') {
            return 'text';
        }

        return 'tel';
    }, [focusManager.selectedSectionIndexes, state.sections]);

    function onInput(key: string) {
        if (state.readOnly || state.disabled) {
            return;
        }

        const sectionIndex = focusManager.activeSectionIndex;
        if (sectionIndex === -1) {
            return;
        }

        const section = state.sections[sectionIndex];
        const isLastSection = focusManager.isLastSection(sectionIndex);
        let newValue = enteredKeys.current + key;

        const onInputNumber = (numberValue: number) => {
            let sectionValue = numberValue;
            const sectionMaxValue = section.maxValue ?? 0;
            const allowsZero = section.minValue === 0;
            let shouldResetUserInput;
            if (
                // 12-hour clock format with AM/PM
                section.type === 'hour' &&
                (sectionMaxValue === 11 || section.minValue === 12)
            ) {
                if (sectionValue > 12) {
                    sectionValue = Number(key);
                    newValue = key;
                }
                if (sectionValue === 0) {
                    sectionValue = -Infinity;
                }
                if (sectionValue === 12) {
                    sectionValue = 0;
                }
                if (section.minValue === 12) {
                    sectionValue += 12;
                }
                shouldResetUserInput = Number(newValue + '0') > 12;
            } else if (sectionValue > sectionMaxValue) {
                sectionValue = Number(key);
                newValue = key;
                if (sectionValue > sectionMaxValue) {
                    enteredKeys.current = '';
                    return;
                }
            }

            const shouldSetValue = sectionValue > 0 || (sectionValue === 0 && allowsZero);
            if (shouldSetValue) {
                state.setSection(sectionIndex, sectionValue);
            }

            if (shouldResetUserInput === undefined) {
                shouldResetUserInput = Number(newValue + '0') > sectionMaxValue;
            }
            const isMaxLength = newValue.length >= String(sectionMaxValue).length;
            if (shouldResetUserInput) {
                enteredKeys.current = '';
                if (shouldSetValue) {
                    focusManager.focusNextSection();
                }
            } else if (isMaxLength && shouldSetValue && !isLastSection) {
                focusManager.focusNextSection();
            } else {
                enteredKeys.current = newValue;
            }
        };

        const onInputString = (stringValue: string) => {
            const options = section.options ?? [];
            let sectionValue = stringValue.toLocaleUpperCase();
            let foundOptions = options.filter((v) => v.startsWith(sectionValue));
            if (foundOptions.length === 0) {
                if (stringValue !== key) {
                    sectionValue = key.toLocaleUpperCase();
                    foundOptions = options.filter((v) => v.startsWith(sectionValue));
                }
                if (foundOptions.length === 0) {
                    enteredKeys.current = '';
                    return;
                }
            }
            const foundValue = foundOptions[0];
            const index = options.indexOf(foundValue);

            if (section.type === 'month') {
                state.setSection(sectionIndex, index + 1);
            } else {
                state.setSection(sectionIndex, index);
            }

            if (foundOptions.length > 1) {
                enteredKeys.current = newValue;
            } else {
                enteredKeys.current = '';
                focusManager.focusNextSection();
            }
        };

        switch (section.type) {
            case 'day':
            case 'hour':
            case 'minute':
            case 'second':
            case 'millisecond':
            case 'quarter':
            case 'year': {
                if (!Number.isInteger(Number(newValue))) {
                    return;
                }
                const numberValue = Number(newValue);
                onInputNumber(numberValue);
                break;
            }
            case 'dayPeriod': {
                onInputString(newValue);
                break;
            }
            case 'weekday':
            case 'month': {
                if (Number.isInteger(Number(newValue))) {
                    const numberValue = Number(newValue);
                    onInputNumber(numberValue);
                } else {
                    onInputString(newValue);
                }
                break;
            }
        }
    }

    function backspace() {
        if (focusManager.selectedSectionIndexes === null) {
            return;
        }
        if (
            focusManager.selectedSectionIndexes.startIndex ===
            focusManager.selectedSectionIndexes.endIndex
        ) {
            const activeSection = state.sections[focusManager.activeSectionIndex];
            if (activeSection.value === null) {
                focusManager.focusPreviousSection();
                return;
            } else if (activeSection.contentType === 'digit') {
                const newValue = Math.floor(activeSection.value / 10);
                if (newValue !== 0) {
                    state.setSection(focusManager.activeSectionIndex, newValue);
                    enteredKeys.current = `${newValue}`;
                    return;
                }
            }
            state.clearSection(focusManager.activeSectionIndex);
        } else {
            state.clearAll();
        }
    }

    const {focusWithinProps} = useFocusWithin({
        onBlurWithin: () => {
            state.confirmPlaceholder();
        },
        onFocusWithinChange(isFocusWithin) {
            state.setActive(isFocusWithin);
        },
    });

    const DOMProps = filterDOMProps(props);
    delete DOMProps.id;

    return {
        groupProps: {
            ...DOMProps,
            ...focusWithinProps,
        },
        inputProps: {
            value: state.isEmpty && !state.isActive && props.placeholder ? '' : text,
            view: props.view,
            size: props.size,
            disabled: state.disabled,
            hasClear: !state.readOnly && !state.isEmpty && props.hasClear,
            placeholder: props.placeholder,
            id: props.id,
            label: props.label,
            startContent: props.startContent,
            endContent: props.endContent,
            pin: props.pin,
            autoFocus: props.autoFocus,
            controlRef: inputRef,
            autoComplete: 'off',
            type: 'text',
            validationState: state.validationState,
            errorMessage: props.errorMessage,
            errorPlacement: props.errorPlacement,
            onUpdate(value) {
                if (!value) {
                    state.clearAll();
                }
            },
            onFocus(e) {
                props.onFocus?.(e);

                const fromMouseDown = focusingWithMouse.current;
                focusingWithMouse.current = false;
                if (focusManager.selectedSectionIndexes !== null) {
                    setInnerState({});
                    return;
                }
                if (!fromMouseDown) {
                    syncSelectionFromDOM();
                    return;
                }

                // A mouse click places the native caret after focus.
                const input = e.target;
                setTimeout(() => {
                    if (
                        hasClicked.current ||
                        input !== inputRef.current ||
                        input !== input.ownerDocument.activeElement
                    ) {
                        return;
                    }
                    syncSelectionFromDOM();
                });
            },
            onBlur(e) {
                hasClicked.current = false;
                enteredKeys.current = '';
                props.onBlur?.(e);
                focusManager.focusSection(-1);
            },
            onKeyDown(e) {
                props.onKeyDown?.(e);

                if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    enteredKeys.current = '';
                    focusManager.focusPreviousSection();
                } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    enteredKeys.current = '';
                    focusManager.focusNextSection();
                } else if (e.key === 'Home') {
                    e.preventDefault();
                    enteredKeys.current = '';
                    state.decrementToMin(focusManager.activeSectionIndex);
                } else if (e.key === 'End') {
                    e.preventDefault();
                    enteredKeys.current = '';
                    state.incrementToMax(focusManager.activeSectionIndex);
                } else if (e.key === 'ArrowUp' && !e.altKey) {
                    e.preventDefault();
                    enteredKeys.current = '';
                    state.increment(focusManager.activeSectionIndex);
                } else if (e.key === 'ArrowDown' && !e.altKey) {
                    e.preventDefault();
                    enteredKeys.current = '';
                    state.decrement(focusManager.activeSectionIndex);
                } else if (e.key === 'PageUp') {
                    e.preventDefault();
                    enteredKeys.current = '';
                    state.incrementPage(focusManager.activeSectionIndex);
                } else if (e.key === 'PageDown') {
                    e.preventDefault();
                    enteredKeys.current = '';
                    state.decrementPage(focusManager.activeSectionIndex);
                } else if (e.key === 'Backspace' || e.key === 'Delete') {
                    e.preventDefault();
                    enteredKeys.current = '';
                    backspace();
                } else if (e.key === 'a' && e[CtrlCmd]) {
                    e.preventDefault();
                    enteredKeys.current = '';
                    focusManager.focusSection('all');
                }
            },
            onKeyUp: props.onKeyUp,
            controlProps: {
                'aria-label': props['aria-label'] || undefined,
                'aria-labelledby': props['aria-labelledby'] || undefined,
                'aria-describedby': props['aria-describedby'] || undefined,
                'aria-details': props['aria-details'] || undefined,
                'aria-disabled': state.disabled || undefined,
                readOnly: state.readOnly,
                inputMode,
                onClick(e) {
                    if (props.selectAllOnFirstClick && !hasClicked.current) {
                        hasClicked.current = true;
                        if (!state.isEmpty) {
                            e.preventDefault();
                            enteredKeys.current = '';
                            focusManager.focusSection('all');
                            setInnerState({});
                            return;
                        }
                    }

                    syncSelectionFromDOM();
                },
                onMouseDown(e) {
                    focusingWithMouse.current = e.button === 0;
                    const selection = focusManager.selectedSectionIndexes;
                    if (
                        focusingWithMouse.current &&
                        props.selectAllOnFirstClick &&
                        hasClicked.current &&
                        selection?.startIndex === 0 &&
                        selection.endIndex === positions.length - 1
                    ) {
                        const input = e.currentTarget;
                        const start = input.selectionStart ?? 0;
                        input.setSelectionRange(start, start);
                    }
                },
                onMouseUp(e: React.MouseEvent) {
                    focusingWithMouse.current = false;
                    e.preventDefault();
                },
                onBeforeInput(e) {
                    e.preventDefault();
                    switch (e.nativeEvent.inputType) {
                        case 'deleteContentBackward':
                        case 'deleteContentForward': {
                            enteredKeys.current = '';
                            backspace();
                            break;
                        }
                        default: {
                            const key = e.data;
                            if (key !== undefined && key !== null) {
                                onInput(key);
                            }
                        }
                    }
                },
                onPaste(e: React.ClipboardEvent) {
                    e.preventDefault();
                    if (state.readOnly) {
                        return;
                    }

                    enteredKeys.current = '';
                    const pastedValue = cleanString(e.clipboardData.getData('text'));
                    if (
                        focusManager.selectedSectionIndexes &&
                        focusManager.selectedSectionIndexes.startIndex ===
                            focusManager.selectedSectionIndexes.endIndex
                    ) {
                        const activeSection = state.sections[focusManager.activeSectionIndex];

                        const digitsOnly = /^\d+$/.test(pastedValue);
                        const lettersOnly = /^[a-zA-Z]+$/.test(pastedValue);

                        const isValidValue = Boolean(
                            activeSection &&
                            ((activeSection.contentType === 'digit' && digitsOnly) ||
                                (activeSection.contentType === 'letter' && lettersOnly)),
                        );
                        if (isValidValue) {
                            onInput(pastedValue);
                            return;
                        }
                        if (digitsOnly || lettersOnly) {
                            return;
                        }
                    }

                    state.setValueFromString(pastedValue);
                },
            },
        },
    };
}

function prepareState(sections: DateFieldSection[]) {
    let position = 1;
    let text = '';
    const positions: {start: number; end: number}[] = new Array(sections.length);
    for (let i = 0; i < sections.length; i++) {
        const section = sections[i];
        if (!section) {
            throw new Error('Section must be defined');
        }

        // use bidirectional context to allow the browser autodetect text direction
        const textValue = '\u2068' + section.textValue + '\u2069';
        text += textValue;
        const pos = {start: position, end: position + textValue.length};
        position += textValue.length;
        positions[i] = pos;
    }
    // use ltr direction context to get predictable navigation inside input
    text = '\u2066' + text + '\u2069';
    return {text, positions};
}
