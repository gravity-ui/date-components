'use client';

import React from 'react';

import {
    List,
    useControlledState,
    useDirection,
    useFocusWithin,
    useForkRef,
    useLayoutEffect,
} from '@gravity-ui/uikit';
import type {ListApi, ListFocusOptions, ListItemActionEvent, ListSize} from '@gravity-ui/uikit';

import {block} from '../../utils/cn';
import {filterDOMProps} from '../utils/filterDOMProps';

import {useTimeSelectionState} from './hooks/useTimeSelectionState';
import {i18n} from './i18n';
import type {TimeSelectionProps, TimeSelectionView} from './types';
import type {TimeSelectionColumn, TimeSelectionItem} from './utils';

import './TimeSelection.scss';

const b = block('time-selection');

const COLUMN_LABEL_KEYS = {
    hours: 'Hours',
    meridiem: 'AM/PM',
    milliseconds: 'Milliseconds',
    minutes: 'Minutes',
    seconds: 'Seconds',
} as const;

interface ScrollState {
    /**
     * The option the column was last scrolled to and where it was. A render does not scroll to
     * it again, which would undo a manual scroll; a new value or a row that has moved does
     */
    scrolledTo?: string;
    /** A column that is not laid out (a hidden parent) has nothing to animate from */
    shown: boolean;
}

interface CenterOptions {
    items: TimeSelectionItem[];
    selectedId: string | undefined;
    size: ListSize;
    valueChanged: boolean;
}

function centerSelectedOption(
    container: HTMLElement | null,
    list: ListApi | null,
    state: ScrollState,
    {items, selectedId, size, valueChanged}: CenterOptions,
): ScrollState {
    if (!container || !list) {
        return state;
    }
    if (container.clientHeight === 0) {
        return {shown: false};
    }
    if (selectedId === undefined) {
        // Nothing is selected yet: the list starts from its first row, past the room above it
        if (!state.shown && items.length > 0) {
            list.scrollToItem(items[0].id, {align: 'start'});
        }
        return {shown: true};
    }
    // Options left out above the row and another size move it
    const target = `${selectedId}|${items.findIndex((item) => item.id === selectedId)}|${size}`;
    if (target !== state.scrolledTo || valueChanged) {
        list.scrollToItem(selectedId, {
            align: 'center',
            behavior: state.shown ? 'smooth' : 'instant',
        });
    }
    return {scrolledTo: target, shown: true};
}

function focusColumn(
    lists: Map<TimeSelectionColumn, ListApi>,
    column: TimeSelectionColumn,
    options?: ListFocusOptions,
) {
    lists.get(column)?.focus(options);
}

function getItemContent(item: TimeSelectionItem) {
    return <span className={b('item-text')}>{item.label}</span>;
}

function getItemTextValue(item: TimeSelectionItem) {
    return item.label;
}

interface TimeSelectionColumnViewProps {
    apiRef: React.Ref<ListApi>;
    column: TimeSelectionColumn;
    items: TimeSelectionItem[];
    label: string;
    onFocusColumn: (column: TimeSelectionColumn) => void;
    onMove: (column: TimeSelectionColumn, offset: -1 | 1) => void;
    onSelect: (
        column: TimeSelectionColumn,
        item: TimeSelectionItem,
        event: ListItemActionEvent,
    ) => void;
    readOnly: boolean;
    selectedId: string | undefined;
    size: ListSize;
    /** Changes with the value and with every pick: both bring the column back to its option */
    valueKey: string;
}

function TimeSelectionColumnView({
    apiRef,
    column,
    items,
    label,
    onFocusColumn,
    onMove,
    onSelect,
    readOnly,
    selectedId,
    size,
    valueKey,
}: TimeSelectionColumnViewProps) {
    const direction = useDirection();
    const containerRef = React.useRef<HTMLDivElement>(null);
    const listRef = React.useRef<ListApi>(null);
    const handleListRef = useForkRef(listRef, apiRef);
    const scrollStateRef = React.useRef<ScrollState>({shown: false});
    // Only a column with focus has an active row (hover alone does not set one), so the column
    // is always entered at the selected option
    const [activeId, setActiveId] = React.useState<string | null>(null);
    // A column that was hidden is centered once it is laid out again. A resize of a visible
    // column is not a reason to scroll: that would undo a manual scroll
    const [laidOut, setLaidOut] = React.useState(true);

    const scrolledValueKeyRef = React.useRef(valueKey);
    useLayoutEffect(() => {
        const valueChanged = scrolledValueKeyRef.current !== valueKey;
        scrolledValueKeyRef.current = valueKey;
        scrollStateRef.current = centerSelectedOption(
            containerRef.current,
            listRef.current,
            scrollStateRef.current,
            {items, selectedId, size, valueChanged},
        );
    }, [items, laidOut, selectedId, size, valueKey]);

    React.useEffect(() => {
        const container = containerRef.current;
        if (!container || typeof ResizeObserver === 'undefined') {
            return undefined;
        }
        const observer = new ResizeObserver(() => setLaidOut(container.clientHeight > 0));
        observer.observe(container);
        return () => observer.disconnect();
    }, []);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
            return;
        }
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            const forward = (event.key === 'ArrowRight') === (direction !== 'rtl');
            onMove(column, forward ? 1 : -1);
        }
    };

    return (
        <List
            ref={containerRef}
            apiRef={handleListRef}
            role="listbox"
            aria-label={label}
            className={b('column')}
            size={size}
            items={items}
            getItemContent={getItemContent}
            getItemTextValue={getItemTextValue}
            selectionMode="single"
            selectedIds={selectedId === undefined ? [] : [selectedId]}
            activeItemId={items.some((item) => item.id === activeId) ? activeId : null}
            onActiveItemUpdate={(id) => {
                if (containerRef.current?.contains(document.activeElement)) {
                    setActiveId(id);
                }
            }}
            onItemAction={(_id, item, event) => onSelect(column, item, event)}
            containerProps={{
                'aria-readonly': readOnly || undefined,
                onBlur: (event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                        setActiveId(null);
                    }
                },
                onFocus: (event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                        onFocusColumn(column);
                    }
                },
                onKeyDown: handleKeyDown,
            }}
        />
    );
}

export function TimeSelection(props: TimeSelectionProps) {
    const {size = 'm'} = props;
    const state = useTimeSelectionState(props);
    const {t} = i18n.useTranslation();
    const listsRef = React.useRef(new Map<TimeSelectionColumn, ListApi>());

    const [focusedView, setFocusedView] = useControlledState<
        TimeSelectionView | null,
        TimeSelectionView
    >(props.focusedView, props.defaultFocusView ?? null, props.onFocusViewUpdate);
    React.useEffect(() => {
        if (focusedView) {
            focusColumn(listsRef.current, focusedView);
        }
    }, [focusedView]);

    // Focus moves after the picked value is rendered: the pick may change what is selected in
    // the next column (the value is kept within the range, the first pick fills every unit).
    // The pick brings the column back to its option itself, so the focus does not scroll
    const [focusRequest, setFocusRequest] = React.useState<{
        column: TimeSelectionColumn;
        focusVisible: boolean;
    }>();
    useLayoutEffect(() => {
        if (focusRequest) {
            focusColumn(listsRef.current, focusRequest.column, {
                focusVisible: focusRequest.focusVisible,
                scroll: 'none',
            });
        }
    }, [focusRequest]);

    const getNeighbor = (column: TimeSelectionColumn, offset: -1 | 1) => {
        const index = state.columns.findIndex((entry) => entry.column === column);
        return index === -1 ? undefined : state.columns[index + offset]?.column;
    };

    const handleFocusColumn = (column: TimeSelectionColumn) => {
        if (column !== 'meridiem') {
            setFocusedView(column);
        }
    };

    const handleMove = (column: TimeSelectionColumn, offset: -1 | 1) => {
        const neighbor = getNeighbor(column, offset);
        if (neighbor) {
            focusColumn(listsRef.current, neighbor);
        }
    };

    const [pickCount, setPickCount] = React.useState(0);
    const handleSelect = (
        column: TimeSelectionColumn,
        item: TimeSelectionItem,
        event: ListItemActionEvent,
    ) => {
        // A held Enter must neither run focus through the columns nor pick in the next one
        if (('key' in event && event.repeat) || !state.selectItem(column, item)) {
            return;
        }
        setPickCount((count) => count + 1);
        const next = getNeighbor(column, 1);
        if (next) {
            // After a click the keys still go on from the next column, but it shows no keyboard
            // cursor until a key is pressed there
            setFocusRequest({column: next, focusVisible: 'key' in event});
        }
    };

    const {focusWithinProps} = useFocusWithin({
        onBlurWithin: props.onBlur,
        onFocusWithin: props.onFocus,
    });

    return (
        <div
            {...filterDOMProps(props, {labelable: true})}
            role="group"
            aria-disabled={state.disabled || undefined}
            className={b({disabled: state.disabled, size}, props.className)}
            style={props.style}
            {...focusWithinProps}
        >
            {state.columns.map(({column, items, selectedId}) => (
                <TimeSelectionColumnView
                    key={column}
                    apiRef={(api) => {
                        if (api) {
                            listsRef.current.set(column, api);
                        } else {
                            listsRef.current.delete(column);
                        }
                    }}
                    column={column}
                    items={items}
                    label={t(COLUMN_LABEL_KEYS[column])}
                    onFocusColumn={handleFocusColumn}
                    onMove={handleMove}
                    onSelect={handleSelect}
                    readOnly={state.readOnly}
                    selectedId={selectedId}
                    size={size}
                    valueKey={`${state.valueKey}|${pickCount}`}
                />
            ))}
        </div>
    );
}
