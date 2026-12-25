<!--GITHUB_BLOCK-->

# TimePanel

<!--/GITHUB_BLOCK-->

`TimePanel` lets a user set a time in a time field or pick it from the columns of [`TimeSelection`](../TimeSelection/README.md) under the field. Both edit the same value. It can be controlled if you set the `value` property. Or it can be uncontrolled if you don't set any value, but in this case you can manage the initial state with the optional property `defaultValue`. The component is uncontrolled by default.

For a range of time, use [`RangeTimePanel`](../RangeTimePanel/README.md).

> [!WARNING]
> `TimePanel` is unstable: its API may change in a minor release. It is exported from the `unstable` entry point, not from the package root.

```tsx
import {TimePanel} from '@gravity-ui/date-components/unstable';
```

## Value

The panel changes only the time of the value: the date stays as it is. While there is no value, a typed time or the first pick is applied to `placeholderValue`, today at midnight by default.

`onUpdate` is called when the value changes: a pick of the option that is already selected does not call it.

```tsx
import type {DateTime} from '@gravity-ui/date-utils';

const [value, setValue] = React.useState<DateTime | null>(null);

<TimePanel value={value} onUpdate={setValue} />;
```

### Min and max value

`minValue` and `maxValue` limit the time a user may select: the field shows a value out of them as invalid, the columns show the options out of them as unavailable. See [min and max value of `TimeSelection`](../TimeSelection/README.md#min-and-max-value).

`isTimeUnavailable` and `timeSteps` are passed to the columns: see [unavailable time](../TimeSelection/README.md#unavailable-time) and [steps](../TimeSelection/README.md#steps).

## Views

`views` and `ampm` are passed to the columns as is: see [views](../TimeSelection/README.md#views) and [12-hour clock](../TimeSelection/README.md#12-hour-clock). The format of the field is built from them, so the field always has the units of the columns:

| `views`                                           | `ampm` | Format         |
| :------------------------------------------------ | :----: | :------------- |
| `['hours', 'minutes']`                            |        | `HH:mm`        |
| `['hours', 'minutes', 'seconds']`                 |        | `HH:mm:ss`     |
| `['hours', 'minutes', 'seconds', 'milliseconds']` |        | `HH:mm:ss.SSS` |
| `['hours', 'minutes']`                            | `true` | `hh:mm A`      |

```tsx
<TimePanel views={['hours', 'minutes', 'seconds']} ampm />
```

## Field

`fieldProps` are passed to the field: `className`, `endContent`, `hasClear`, `label`, `placeholder` and `startContent`. See [`DateField`](../DateField/README.md).

```tsx
<TimePanel fieldProps={{hasClear: true, label: 'Time'}} />
```

The label is shown at the start of the field, before `startContent`, in the secondary text color, and names the field. The field is outlined with a thick blue line while it has the focus and shows no border without it; an invalid field keeps its error border. The time is shown in the secondary text color while the field has no focus.

## Size

To control the size of the field and of the rows of the columns use the `size` property. Default size is `m`.

The panel is as wide as its columns. The columns show seven rows by default; when the panel gets a height from `style` or `className`, the columns take the height left under the field.

```tsx
<TimePanel size="l" style={{height: 300}} />
```

## States

### Disabled

The state of the `TimePanel` where you don't want the user to be able to interact with the component.

```tsx
<TimePanel disabled={true} />
```

### Readonly

`readOnly` is a boolean attribute that, when set to true, makes the value immutable to the user.

```tsx
<TimePanel readOnly={true} />
```

## Time zone

`timeZone` is the property to set the time zone the value is shown in. [Learn more about time zones](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones#List)

## Properties

| Name                                                             | Description                                                                                                          |                           Type                            |        Default         |
| :--------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------: | :--------------------: |
| [ampm](#views)                                                   | Whether to use the 12-hour clock                                                                                     |                         `boolean`                         |        `false`         |
| className                                                        | The control's wrapper class name                                                                                     |                         `string`                          |                        |
| [defaultValue](#value)                                           | Sets the initial value for uncontrolled component.                                                                   |                     `DateTime` `null`                     |                        |
| [disabled](#disabled)                                            | Indicates that the user cannot interact with the control                                                             |                         `boolean`                         |        `false`         |
| [fieldProps](#field)                                             | Props of the field                                                                                                   |                         `object`                          |                        |
| id                                                               | The control's `id` attribute                                                                                         |                         `string`                          |                        |
| [isTimeUnavailable](../TimeSelection/README.md#unavailable-time) | Callback that is called for each option of a column. If it returns true, then the option is unavailable.             | `((value: DateTime, view: TimeSelectionView) => boolean)` |                        |
| [maxValue](#min-and-max-value)                                   | The maximum allowed date and time that a user may select.                                                            |                        `DateTime`                         |                        |
| [minValue](#min-and-max-value)                                   | The minimum allowed date and time that a user may select.                                                            |                        `DateTime`                         |                        |
| [onUpdate](#value)                                               | Fires when the value changes                                                                                         |           `((value: DateTime \| null) => void)`           |                        |
| [placeholderValue](#value)                                       | The date and the time units that are not set yet while the value is empty                                            |                        `DateTime`                         |   today at midnight    |
| [readOnly](#readonly)                                            | Whether the value is immutable.                                                                                      |                         `boolean`                         |        `false`         |
| [size](#size)                                                    | The size of the field and of the rows of the columns                                                                 |                 `"s"` `"m"` `"l"` `"xl"`                  |         `"m"`          |
| style                                                            | Sets inline style for the element.                                                                                   |                      `CSSProperties`                      |                        |
| [timeSteps](../TimeSelection/README.md#steps)                    | Steps between the options of a column                                                                                |       `Partial<Record<TimeSelectionView, number>>`        |                        |
| [timeZone](#time-zone)                                           | Sets the time zone. [Learn more about time zones](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones#List) |                         `string`                          |                        |
| [value](#value)                                                  | The value of the control                                                                                             |                     `DateTime` `null`                     |                        |
| [views](#views)                                                  | Units to show columns for                                                                                            |                   `TimeSelectionView[]`                   | `['hours', 'minutes']` |
