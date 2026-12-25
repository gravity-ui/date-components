'use client';

import React from 'react';

import {
    ListItemView,
    useControlledState,
    useDirection,
    useFocusWithin,
    useForkRef,
    useLayoutEffect,
} from '@gravity-ui/uikit';
import type {ListItemViewProps} from '@gravity-ui/uikit';

import {block} from '../../utils/cn';
import {filterDOMProps} from '../utils/filterDOMProps';

import {useTimeSelectionState} from './hooks/useTimeSelectionState';
import {i18n} from './i18n';
import type {TimeSelectionProps, TimeSelectionUpdateSource, TimeSelectionView} from './types';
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

const PAGE_ROWS = 5;

/** Where there is no `scrollend`, a scroll is over when the column has been still for this long */
const SCROLL_END_DELAY = 150;

/**
 * A column has stopped when it stays still for this long after the end of a scroll: Firefox
 * ends a scroll on every turn of the wheel
 */
const SETTLE_DELAY = 100;

/** The keys that would scroll the column natively */
const SCROLL_KEYS = new Set(['ArrowDown', 'ArrowUp', 'End', 'Home', 'PageDown', 'PageUp', ' ']);

/** Safari before 26.2 has no `scrollend` */
function hasScrollEnd() {
    return 'onscrollend' in window;
}

function focusColumn(columns: Map<TimeSelectionColumn, HTMLElement>, column: TimeSelectionColumn) {
    const element = columns.get(column);
    // A disabled column has no tabindex, but Firefox focuses any scroll container
    if (element?.hasAttribute('tabindex')) {
        element.focus({preventScroll: true});
    }
}

/** A row the column scrolls to: the edge with the rows above them comes first */
function getRow(scroller: HTMLElement, index: number) {
    return scroller.children[index + 1];
}

function getMiddleIndex(scroller: HTMLElement) {
    const first = getRow(scroller, 0);
    if (!(first instanceof HTMLElement) || first.offsetHeight === 0) {
        return -1;
    }
    const middle = scroller.scrollTop + scroller.clientHeight / 2;
    return Math.round((middle - first.offsetTop - first.offsetHeight / 2) / first.offsetHeight);
}

function scrollToRow(scroller: HTMLElement, index: number, animate: boolean) {
    const row = getRow(scroller, index);
    if (!(row instanceof HTMLElement)) {
        return;
    }
    const top = row.offsetTop + row.offsetHeight / 2 - scroller.clientHeight / 2;
    if (Math.abs(scroller.scrollTop - top) < 1) {
        return;
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scroller.scrollTo({behavior: animate && !reduceMotion ? 'smooth' : 'instant', top});
}

/**
 * The rows a column scrolls through: from the first available option to the last one, with the
 * option it rests on
 */
function getReachableRange(items: TimeSelectionItem[], centeredIndex: number) {
    let start = centeredIndex === -1 ? items.length : centeredIndex;
    let end = centeredIndex;
    items.forEach((item, index) => {
        if (!item.disabled) {
            start = Math.min(start, index);
            end = Math.max(end, index);
        }
    });
    return {end, start};
}

function findAvailable(items: TimeSelectionItem[], from: number, step: -1 | 1) {
    for (let index = from; index >= 0 && index < items.length; index += step) {
        if (!items[index].disabled) {
            return index;
        }
    }
    return undefined;
}

function getKeyTarget(key: string, items: TimeSelectionItem[], index: number, selected: boolean) {
    const last = items.length - 1;
    switch (key) {
        case 'ArrowUp':
        case 'ArrowDown':
            // Without a selection the first key picks the option the column rests on
            if (!selected && items[index] && !items[index].disabled) {
                return index;
            }
            return key === 'ArrowUp'
                ? findAvailable(items, index - 1, -1)
                : findAvailable(items, index + 1, 1);
        case 'PageUp': {
            const target = Math.max(index - PAGE_ROWS, 0);
            return findAvailable(items, target, -1) ?? findAvailable(items, target, 1);
        }
        case 'PageDown': {
            const target = Math.min(index + PAGE_ROWS, last);
            return findAvailable(items, target, 1) ?? findAvailable(items, target, -1);
        }
        case 'Home':
            return findAvailable(items, 0, 1);
        case 'End':
            return findAvailable(items, last, -1);
        default:
            return undefined;
    }
}

interface TimeSelectionColumnViewProps {
    centeredId: string | undefined;
    column: TimeSelectionColumn;
    disabled: boolean;
    items: TimeSelectionItem[];
    label: string;
    /** Reports the pick of the keys */
    onCommit: () => void;
    onFocusColumn: (column: TimeSelectionColumn) => void;
    onMove: (column: TimeSelectionColumn, offset: -1 | 1) => void;
    /** Returns false when the option cannot be picked */
    onSelect: (
        column: TimeSelectionColumn,
        item: TimeSelectionItem,
        source: TimeSelectionUpdateSource,
    ) => boolean;
    readOnly: boolean;
    scrollerRef: React.Ref<HTMLDivElement>;
    selectedId: string | undefined;
    size: ListItemViewProps['size'];
    tabIndex: number;
    valueNow: number | undefined;
    valueText: string | undefined;
}

function TimeSelectionColumnView({
    centeredId,
    column,
    disabled,
    items,
    label,
    onCommit,
    onFocusColumn,
    onMove,
    onSelect,
    readOnly,
    scrollerRef,
    selectedId,
    size,
    tabIndex,
    valueNow,
    valueText,
}: TimeSelectionColumnViewProps) {
    const direction = useDirection();
    const ref = React.useRef<HTMLDivElement>(null);
    const handleRef = useForkRef(ref, scrollerRef);
    // A column that was hidden has nothing to animate from
    const shownRef = React.useRef(false);
    const scrollTimerRef = React.useRef<number>();
    // The column settles some time after a scroll, when the value may have changed
    const settleRef = React.useRef(() => {});
    // Only a scroll by the user picks: the column also scrolls after the value itself, and the
    // end of such a scroll can come when the value has already changed again
    const userScrollRef = React.useRef(false);
    // The key that has made the last pick: the release of any other key does not report it
    const pickKeyRef = React.useRef<string>();
    // A column that was hidden is centered once it is laid out again
    const [laidOut, setLaidOut] = React.useState(true);
    // Every pick brings the column to the option of the value, also when the value stays
    const [pickCount, setPickCount] = React.useState(0);

    const available = items.filter((item) => !item.disabled);
    const centeredIndex = items.findIndex((item) => item.id === centeredId);
    const range = getReachableRange(items, centeredIndex);
    const reachable = items.slice(range.start, range.end + 1);
    const centeredRow = centeredIndex - range.start;

    const pick = (item: TimeSelectionItem, source: TimeSelectionUpdateSource) => {
        if (!onSelect(column, item, source)) {
            return false;
        }
        setPickCount((count) => count + 1);
        return true;
    };

    const settle = () => {
        const scroller = ref.current;
        const userScroll = userScrollRef.current;
        userScrollRef.current = false;
        if (!scroller) {
            return;
        }
        const item = reachable[getMiddleIndex(scroller)];
        if (item && item.id !== centeredId && (!userScroll || !pick(item, 'scroll'))) {
            scrollToRow(scroller, centeredRow, true);
        }
    };

    const handleClick = (item: TimeSelectionItem) => {
        userScrollRef.current = false;
        pick(item, 'click');
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
            return;
        }
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            const forward = (event.key === 'ArrowRight') === (direction !== 'rtl');
            onMove(column, forward ? 1 : -1);
            return;
        }
        if (event.key === 'Enter') {
            event.preventDefault();
            // A held Enter must not run focus through the columns
            if (!event.repeat) {
                onMove(column, 1);
            }
            return;
        }
        if (!SCROLL_KEYS.has(event.key)) {
            return;
        }
        // The keys change the value, and the column follows it
        event.preventDefault();
        userScrollRef.current = false;
        const index = getKeyTarget(event.key, items, centeredIndex, selectedId !== undefined);
        if (index !== undefined && (index !== centeredIndex || selectedId === undefined)) {
            pickKeyRef.current = event.code;
            pick(items[index], 'keyboard');
        }
    };

    const handleKeyUp = (event: React.KeyboardEvent<HTMLDivElement>) => {
        // macOS does not report the release of a key while Cmd is held
        if (event.code === pickKeyRef.current || event.key === 'Meta') {
            onCommit();
        }
    };

    const scheduleSettle = (delay: number) => {
        window.clearTimeout(scrollTimerRef.current);
        scrollTimerRef.current = window.setTimeout(() => settleRef.current(), delay);
    };

    const handleScroll = () => {
        window.clearTimeout(scrollTimerRef.current);
        if (!hasScrollEnd()) {
            scheduleSettle(SCROLL_END_DELAY);
        }
    };

    // A turn of the wheel that scrolls no more, at the end of the column, settles it too
    const handleUserScroll = () => {
        userScrollRef.current = true;
        scheduleSettle(SETTLE_DELAY);
    };

    const renderRow = (item: TimeSelectionItem) => (
        <ListItemView
            key={item.id}
            aria-hidden
            // The column passes over an unavailable option, unless the value is there
            className={b('row', {snap: !item.disabled || item.id === centeredId})}
            disabled={item.disabled}
            hovered={false}
            size={size}
            onClick={() => handleClick(item)}
        >
            <span className={b('row-text')}>{item.label}</span>
        </ListItemView>
    );

    useLayoutEffect(() => {
        settleRef.current = settle;
    });

    useLayoutEffect(() => {
        // The column follows the value, so a scroll that was about to settle is over
        window.clearTimeout(scrollTimerRef.current);
        userScrollRef.current = false;
        const scroller = ref.current;
        if (!scroller) {
            return;
        }
        if (scroller.clientHeight === 0) {
            shownRef.current = false;
            // Safari does not report a column that is hidden from the start
            setLaidOut(false);
            return;
        }
        scrollToRow(scroller, centeredRow, shownRef.current);
        shownRef.current = true;
    }, [centeredRow, laidOut, pickCount, size]);

    // React 18 has no `onScrollEnd`
    React.useEffect(() => {
        const scroller = ref.current;
        if (!scroller || !hasScrollEnd()) {
            return undefined;
        }
        const handleScrollEnd = () => scheduleSettle(SETTLE_DELAY);
        scroller.addEventListener('scrollend', handleScrollEnd);
        return () => scroller.removeEventListener('scrollend', handleScrollEnd);
    });

    React.useEffect(() => {
        const scroller = ref.current;
        if (!scroller || typeof ResizeObserver === 'undefined') {
            return undefined;
        }
        const observer = new ResizeObserver(() => setLaidOut(scroller.clientHeight > 0));
        observer.observe(scroller);
        return () => observer.disconnect();
    }, []);

    return (
        <div className={b('column')}>
            {/* The middle row of the column: the rows pass behind it. With nothing selected it
                still shows where the column picks */}
            <ListItemView
                aria-hidden
                className={b('band')}
                disabled={disabled}
                hovered={selectedId === undefined}
                selected={selectedId !== undefined}
                selectionStyle="highlight"
                size={size}
            >
                {null}
            </ListItemView>
            {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- a disabled column has no tab stop, like a disabled field */}
            <div
                ref={handleRef}
                role="spinbutton"
                aria-label={label}
                aria-valuemin={available[0]?.value}
                aria-valuemax={available[available.length - 1]?.value}
                aria-valuenow={valueNow}
                aria-valuetext={valueText}
                aria-readonly={readOnly || undefined}
                aria-disabled={disabled || undefined}
                tabIndex={disabled ? undefined : tabIndex}
                className={b('wheel')}
                onBlur={onCommit}
                onFocus={() => onFocusColumn(column)}
                onKeyDown={handleKeyDown}
                onKeyUp={handleKeyUp}
                onScroll={handleScroll}
                onTouchStart={handleUserScroll}
                onWheel={handleUserScroll}
            >
                {/* The room above the first row and below the last one, so that they reach the
                    middle too. It shows the rows out of the reach of the scroll */}
                <div className={b('edge', {side: 'start'})}>
                    {items.slice(0, range.start).map(renderRow)}
                </div>
                {reachable.map(renderRow)}
                <div className={b('edge', {side: 'end'})}>
                    {items.slice(range.end + 1).map(renderRow)}
                </div>
            </div>
        </div>
    );
}

export function TimeSelection(props: TimeSelectionProps) {
    const {size = 'm'} = props;
    const state = useTimeSelectionState(props);
    const {t} = i18n.useTranslation();
    const columnsRef = React.useRef(new Map<TimeSelectionColumn, HTMLElement>());
    const [activeColumn, setActiveColumn] = React.useState<TimeSelectionColumn>();

    const [, setFocusedView] = useControlledState<TimeSelectionView | null, TimeSelectionView>(
        props.focusedView,
        props.defaultFocusView ?? null,
        props.onFocusViewUpdate,
    );
    // Only the props move focus: the column focused by the user is reported, not focused again
    const [initialView] = React.useState(props.defaultFocusView);
    const requestedView = props.focusedView ?? initialView;
    const {focusWithinProps} = useFocusWithin({
        onBlurWithin: props.onBlur,
        onFocusWithin: props.onFocus,
    });

    // The component is one tab stop: the column focused last, the first one before that
    const tabColumn = state.columns.some((entry) => entry.column === activeColumn)
        ? activeColumn
        : state.columns[0]?.column;

    const getNeighbor = (column: TimeSelectionColumn, offset: -1 | 1) => {
        const index = state.columns.findIndex((entry) => entry.column === column);
        return index === -1 ? undefined : state.columns[index + offset]?.column;
    };

    const handleFocusColumn = (column: TimeSelectionColumn) => {
        setActiveColumn(column);
        if (column !== 'meridiem') {
            setFocusedView(column);
        }
    };

    const handleMove = (column: TimeSelectionColumn, offset: -1 | 1) => {
        const neighbor = getNeighbor(column, offset);
        if (neighbor) {
            focusColumn(columnsRef.current, neighbor);
        }
    };

    const handleSelect = (
        column: TimeSelectionColumn,
        item: TimeSelectionItem,
        source: TimeSelectionUpdateSource,
    ) => {
        if (!state.selectItem(column, item, source)) {
            return false;
        }
        const next = getNeighbor(column, 1);
        if (source === 'click' && next) {
            focusColumn(columnsRef.current, next);
        }
        return true;
    };

    React.useEffect(() => {
        if (requestedView) {
            focusColumn(columnsRef.current, requestedView);
        }
    }, [requestedView]);

    return (
        <div
            {...filterDOMProps(props, {labelable: true})}
            role="group"
            aria-disabled={state.disabled || undefined}
            className={b(
                {disabled: state.disabled, 'read-only': state.readOnly, size},
                props.className,
            )}
            style={props.style}
            {...focusWithinProps}
        >
            {state.columns.map(({centeredId, column, items, selectedId, valueNow, valueText}) => (
                <TimeSelectionColumnView
                    key={column}
                    centeredId={centeredId}
                    column={column}
                    disabled={state.disabled}
                    items={items}
                    label={t(COLUMN_LABEL_KEYS[column])}
                    onCommit={state.commit}
                    onFocusColumn={handleFocusColumn}
                    onMove={handleMove}
                    onSelect={handleSelect}
                    readOnly={state.readOnly}
                    scrollerRef={(element) => {
                        if (element) {
                            columnsRef.current.set(column, element);
                        } else {
                            columnsRef.current.delete(column);
                        }
                    }}
                    selectedId={selectedId}
                    size={size}
                    tabIndex={column === tabColumn ? 0 : -1}
                    valueNow={valueNow}
                    valueText={valueText}
                />
            ))}
        </div>
    );
}
