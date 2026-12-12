<!--GITHUB_BLOCK-->

# RangeTimePanel

<!--/GITHUB_BLOCK-->

`RangeTimePanel` lets a user set the times of a range: a field for the start, a field for the end and one set of [`TimeSelection`](../TimeSelection/README.md) columns under them that edits the active part. It can be controlled if you set the `value` property. Or it can be uncontrolled if you don't set any value, but in this case you can manage the initial state with the optional property `defaultValue`. The component is uncontrolled by default.

It works as [`TimePanel`](../TimePanel/README.md) with two fields: the views, the format of the fields, the limits, the size and the states are the same. This page describes what the range adds.

> [!WARNING]
> `RangeTimePanel` is unstable: its API may change in a minor release. It is exported from the `unstable` entry point, not from the package root.

```tsx
import {RangeTimePanel} from '@gravity-ui/date-components/unstable';
```

## Value

The value is an object with the `start` and the `end` of the range, each of them may be empty. The panel changes only their times: the dates stay as they are. The end is not limited by the start.

While a part is empty, a typed time or the first pick is applied to the date of `placeholderValue` (today by default): at the start of the day for the start, at the end of the day for the end. Picking `14` in the hours column for an empty end gives 14:59:59.999.

A time typed into the end field is moved to the end of its last unit, as a pick in the columns leaves it: typing `14:00` gives 14:00:59.999.

```tsx
import type {DateTime} from '@gravity-ui/date-utils';
import type {RangeValue} from '@gravity-ui/date-components';

const [value, setValue] = React.useState<RangeValue<DateTime | null>>({start: null, end: null});

<RangeTimePanel value={value} onUpdate={setValue} />;
```

## Active part

The columns edit the active part, and its field is outlined (see [Fields](#fields)). A focus in a field makes its part active, so does its clear button. A pick in the last column of the start — the last of the views, or AM/PM on the 12-hour clock — makes the end active and moves focus to the end field, at its first unit: a user goes through the start and then through the end.

The active part can be controlled with `activePart` and `onActivePartUpdate`, or set initially with `defaultActivePart`. It is `start` by default.

```tsx
import type {RangeTimePanelPart} from '@gravity-ui/date-components/unstable';

const [activePart, setActivePart] = React.useState<RangeTimePanelPart>('start');

<RangeTimePanel activePart={activePart} onActivePartUpdate={setActivePart} />;
```

## Fields

`startFieldProps` and `endFieldProps` are passed to the fields of the start and the end: `className`, `endContent`, `hasClear`, `label`, `placeholder` and `startContent`. See [`DateField`](../DateField/README.md). The texts of the rows go to `label`; the clear button empties its part.

```tsx
<RangeTimePanel
  startFieldProps={{hasClear: true, label: 'From'}}
  endFieldProps={{hasClear: true, label: 'To'}}
/>
```

Each field is a row: the label at the start, in the secondary text color, and the time at the end. The field of the active part is outlined with a thick blue line, the other field shows no border; an invalid field keeps its error border.

The rows are styled with the CSS variables of the uikit `TextInput` and of `DateField` (see the [CSS API](../DateField/README.md#css-api) of `DateField`), so the `className` of a field can override them. For example, to put the time next to the label, set `--g-date-field-text-align`:

```css
.range-time-field {
  --g-date-field-text-align: start;
}
```

```tsx
<RangeTimePanel
  startFieldProps={{className: 'range-time-field', label: 'From'}}
  endFieldProps={{className: 'range-time-field', label: 'To'}}
/>
```

## Properties

| Name                                                             | Description                                                                                                          |                           Type                            |        Default         |
| :--------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------: | :--------------------: |
| [activePart](#active-part)                                       | The part of the range the columns edit                                                                               |                     `"start"` `"end"`                     |                        |
| [ampm](../TimePanel/README.md#views)                             | Whether to use the 12-hour clock                                                                                     |                         `boolean`                         |        `false`         |
| className                                                        | The control's wrapper class name                                                                                     |                         `string`                          |                        |
| [defaultActivePart](#active-part)                                | The part of the range the columns edit initially                                                                     |                     `"start"` `"end"`                     |       `"start"`        |
| [defaultValue](#value)                                           | Sets the initial value for uncontrolled component.                                                                   |              `RangeValue<DateTime \| null>`               |                        |
| [disabled](../TimePanel/README.md#disabled)                      | Indicates that the user cannot interact with the control                                                             |                         `boolean`                         |        `false`         |
| [endFieldProps](#fields)                                         | Props of the end field                                                                                               |                         `object`                          |                        |
| id                                                               | The control's `id` attribute                                                                                         |                         `string`                          |                        |
| [isTimeUnavailable](../TimeSelection/README.md#unavailable-time) | Callback that is called for each option of a column. If it returns true, then the option is unavailable.             | `((value: DateTime, view: TimeSelectionView) => boolean)` |                        |
| [maxValue](../TimePanel/README.md#min-and-max-value)             | The maximum allowed date and time that a user may select.                                                            |                        `DateTime`                         |                        |
| [minValue](../TimePanel/README.md#min-and-max-value)             | The minimum allowed date and time that a user may select.                                                            |                        `DateTime`                         |                        |
| [onActivePartUpdate](#active-part)                               | Fires when the active part changes                                                                                   |           `((part: "start" \| "end") => void)`            |                        |
| [onUpdate](#value)                                               | Fires when the value changes                                                                                         |     `((value: RangeValue<DateTime \| null>) => void)`     |                        |
| [placeholderValue](#value)                                       | The date of the parts that are empty                                                                                 |                        `DateTime`                         |         today          |
| [readOnly](../TimePanel/README.md#readonly)                      | Whether the value is immutable.                                                                                      |                         `boolean`                         |        `false`         |
| [size](../TimePanel/README.md#size)                              | The size of the fields and of the rows of the columns                                                                |                 `"s"` `"m"` `"l"` `"xl"`                  |         `"m"`          |
| [startFieldProps](#fields)                                       | Props of the start field                                                                                             |                         `object`                          |                        |
| style                                                            | Sets inline style for the element.                                                                                   |                      `CSSProperties`                      |                        |
| [timeSteps](../TimeSelection/README.md#steps)                    | Steps between the options of a column                                                                                |       `Partial<Record<TimeSelectionView, number>>`        |                        |
| [timeZone](../TimePanel/README.md#time-zone)                     | Sets the time zone. [Learn more about time zones](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones#List) |                         `string`                          |                        |
| [value](#value)                                                  | The value of the control                                                                                             |              `RangeValue<DateTime \| null>`               |                        |
| [views](../TimePanel/README.md#views)                            | Units to show columns for                                                                                            |                   `TimeSelectionView[]`                   | `['hours', 'minutes']` |
