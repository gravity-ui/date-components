# Changelog

## [5.1.1](https://github.com/gravity-ui/date-components/compare/v5.1.0...v5.1.1) (2026-12-23)


### Bug Fixes

* **date-field:** prevent redundant updates on blur ([#313](https://github.com/gravity-ui/date-components/issues/313)) ([3a9de28](https://github.com/gravity-ui/date-components/commit/3a9de28575f8a34e8ca39e59573ed20aee177635))

## [5.1.0](https://github.com/gravity-ui/date-components/compare/v5.0.0...v5.1.0) (2026-12-03)


### Features

* support milliseconds in date components ([#294](https://github.com/gravity-ui/date-components/issues/294)) ([5581204](https://github.com/gravity-ui/date-components/commit/55812041656bda7b91c37b2137f974a357cf4e7b))


### Bug Fixes

* **date-field:** handle arrow keys immediately after focus ([#300](https://github.com/gravity-ui/date-components/issues/300)) ([8a7cf81](https://github.com/gravity-ui/date-components/commit/8a7cf8124f9895265c69ad80b2ef0d0939a3185e))

## [5.0.0](https://github.com/gravity-ui/date-components/compare/v4.1.0...v5.0.0) (2026-10-27)


### ⚠ BREAKING CHANGES

* update to uikit 8 ([#292](https://github.com/gravity-ui/date-components/issues/292))

### Features

* update to uikit 8 ([#292](https://github.com/gravity-ui/date-components/issues/292)) ([c66ad34](https://github.com/gravity-ui/date-components/commit/c66ad34b7a3f48c553f377f95d6433820f3a1e13))

## [4.1.0](https://github.com/gravity-ui/date-components/compare/v4.0.0...v4.1.0) (2026-08-26)


### Features

* add calendar popup placement to relative range picker ([#290](https://github.com/gravity-ui/date-components/issues/290)) ([74bde29](https://github.com/gravity-ui/date-components/commit/74bde292fbcd7073144b2baf1cef8eb560deb268))

## [4.0.0](https://github.com/gravity-ui/date-components/compare/v3.4.2...v4.0.0) (2026-08-02)


### ⚠ BREAKING CHANGES

* **RelativeDateField:** call onUpdate only on valid input ([#274](https://github.com/gravity-ui/date-components/issues/274))
* selection end text colors ([#231](https://github.com/gravity-ui/date-components/issues/231))
* **Range/DateField:** support entering invalid dates ([#268](https://github.com/gravity-ui/date-components/issues/268))

### Features

* **Calendar:** support multi-selection ([#246](https://github.com/gravity-ui/date-components/issues/246)) ([57a0f72](https://github.com/gravity-ui/date-components/commit/57a0f72e8be39cb649afaf4b8f4309e1767c2eac))
* **DateField:** delete section behaviour ([#276](https://github.com/gravity-ui/date-components/issues/276)) ([bcbd252](https://github.com/gravity-ui/date-components/commit/bcbd252133527e48d6bee223b3b7903ff9a25cb2))
* improve agent docs ([#286](https://github.com/gravity-ui/date-components/issues/286)) ([b4dabad](https://github.com/gravity-ui/date-components/commit/b4dabad1dc2c0b29cc8b604cd9fdf2d7d9d481f6))
* **Range/DateField:** support entering invalid dates ([#268](https://github.com/gravity-ui/date-components/issues/268)) ([e71f58d](https://github.com/gravity-ui/date-components/commit/e71f58d7c976b10477ed8fb9fa7bd9c5e95da4e3))
* **RelativeDateField:** call onUpdate only on valid input ([#274](https://github.com/gravity-ui/date-components/issues/274)) ([60aac46](https://github.com/gravity-ui/date-components/commit/60aac46bae59e896a092192f32ae853efdc4737f))
* **RelativeRangeDatePicker:** allow null values in relative range presets ([#188](https://github.com/gravity-ui/date-components/issues/188)) ([405da9e](https://github.com/gravity-ui/date-components/commit/405da9e79110f84ebaad309e6baefbd75eeea610))
* **RelativeRangeDatePicker:** allow select range in docs popover ([#275](https://github.com/gravity-ui/date-components/issues/275)) ([25b289d](https://github.com/gravity-ui/date-components/commit/25b289df466ce04c923fb6cda2311e4056a47792))
* selection end text colors ([#231](https://github.com/gravity-ui/date-components/issues/231)) ([21e8d1d](https://github.com/gravity-ui/date-components/commit/21e8d1d25267a6fb30fcfde5158e4f3620c63ce5))


### Bug Fixes

* **pickers:** close picker popup on Escape key press ([#279](https://github.com/gravity-ui/date-components/issues/279)) ([cc274ed](https://github.com/gravity-ui/date-components/commit/cc274ed190373327467617590e4397e92b13d663))
* **RelativeRangeDatePicker:** remove redundant mobile checks ([#281](https://github.com/gravity-ui/date-components/issues/281)) ([449f07d](https://github.com/gravity-ui/date-components/commit/449f07db1c713326eeb5b2c28bc8b318cc9d0680))
* typo in i18n validation for later and earlier ([#284](https://github.com/gravity-ui/date-components/issues/284)) ([0a02ff2](https://github.com/gravity-ui/date-components/commit/0a02ff2b4857532eebf221d4d0dc4aa08cec896a))

## [3.4.2](https://github.com/gravity-ui/date-components/compare/v3.4.1...v3.4.2) (2026-02-06)


### Bug Fixes

* **Range/DateField:** use lang from uikit provider to display date parts ([#265](https://github.com/gravity-ui/date-components/issues/265)) ([26c2a38](https://github.com/gravity-ui/date-components/commit/26c2a387a2818040077c94f4dd1325e26cf3cf6f))

## [3.4.1](https://github.com/gravity-ui/date-components/compare/v3.4.0...v3.4.1) (2025-11-24)


### Bug Fixes

* **RelativeRangeDatePicker:** correctly show chosen preset title ([#241](https://github.com/gravity-ui/date-components/issues/241)) ([b8bae21](https://github.com/gravity-ui/date-components/commit/b8bae21c269070f8b0fa808535532e0d4635a1bf))

## [3.4.0](https://github.com/gravity-ui/date-components/compare/v3.3.2...v3.4.0) (2025-10-21)


### Features

* **Calendar:** use outlined buttons view in case of xl size ([#216](https://github.com/gravity-ui/date-components/issues/216)) ([281e02f](https://github.com/gravity-ui/date-components/commit/281e02f8ad63c62d0c5f83236a6aa993821034e1))


### Bug Fixes

* **DateField:** use current language for initial state ([#234](https://github.com/gravity-ui/date-components/issues/234)) ([0233c4b](https://github.com/gravity-ui/date-components/commit/0233c4bda43f3cb20d28ad1269ad09fd29fcc93c))

## [3.3.2](https://github.com/gravity-ui/date-components/compare/v3.3.1...v3.3.2) (2025-09-26)


### Bug Fixes

* **DateField:** use named import of dayjs ([#228](https://github.com/gravity-ui/date-components/issues/228)) ([b32e472](https://github.com/gravity-ui/date-components/commit/b32e472d05c3a3f8a4941b69f3115e8177aeeb15))

## [3.3.1](https://github.com/gravity-ui/date-components/compare/v3.3.0...v3.3.1) (2025-09-25)


### Bug Fixes

* bundler cannot resolve dayjs module ([#224](https://github.com/gravity-ui/date-components/issues/224)) ([7ae1352](https://github.com/gravity-ui/date-components/commit/7ae1352e59b5454b208b187b386074b550625672))

## [3.3.0](https://github.com/gravity-ui/date-components/compare/v3.2.4...v3.3.0) (2025-09-23)


### Features

* allow to set data-* attributes ([#221](https://github.com/gravity-ui/date-components/issues/221)) ([0fca5eb](https://github.com/gravity-ui/date-components/commit/0fca5eb6a50a665520af45f9401772061ce3f334))
* use lang from uikit provider ([#217](https://github.com/gravity-ui/date-components/issues/217)) ([9de3fa6](https://github.com/gravity-ui/date-components/commit/9de3fa66e98d6056a0476d56e8973ccf7a5f0b73))


### Bug Fixes

* **RangeCalendar:** ensure buttons are focused on click in Safari ([#219](https://github.com/gravity-ui/date-components/issues/219)) ([03f4f33](https://github.com/gravity-ui/date-components/commit/03f4f33bcc4557e684c26fd68d41a8d68a923b37))

## [3.2.4](https://github.com/gravity-ui/date-components/compare/v3.2.3...v3.2.4) (2025-08-04)


### Bug Fixes

* **build:** add version to generated package.json files ([#214](https://github.com/gravity-ui/date-components/issues/214)) ([f9030ab](https://github.com/gravity-ui/date-components/commit/f9030abc7873e944e00f13e1acffac84620568bb))
* **RangeDateSelection:** use base selection color for selected area ([#212](https://github.com/gravity-ui/date-components/issues/212)) ([2191d5b](https://github.com/gravity-ui/date-components/commit/2191d5bce24c79a92494fc7e57bb450324d5b3a9))

## [3.2.3](https://github.com/gravity-ui/date-components/compare/v3.2.2...v3.2.3) (2025-07-03)


### Bug Fixes

* **DateField:** correctly check sections constraints on user input ([#206](https://github.com/gravity-ui/date-components/issues/206)) ([f5eed7a](https://github.com/gravity-ui/date-components/commit/f5eed7a0d21eff93cfe829f06649b7f3ec0bf7ee))

## [3.2.2](https://github.com/gravity-ui/date-components/compare/v3.2.1...v3.2.2) (2025-06-30)


### Bug Fixes

* **build:** treeshaking ([#200](https://github.com/gravity-ui/date-components/issues/200)) ([2988371](https://github.com/gravity-ui/date-components/commit/298837163487affe99632c7f354d42cce9d82b0b))

## [3.2.1](https://github.com/gravity-ui/date-components/compare/v3.2.0...v3.2.1) (2025-06-23)


### Bug Fixes

* **DateField:** can not switch segment when entering "00" ([#198](https://github.com/gravity-ui/date-components/issues/198)) ([a680c68](https://github.com/gravity-ui/date-components/commit/a680c68bb7b0411c5e15d8a33fe4f52518fe7d93))

## [3.2.0](https://github.com/gravity-ui/date-components/compare/v3.1.1...v3.2.0) (2025-06-17)


### Features

* **DateField:** add `parseDateFromString` property ([#190](https://github.com/gravity-ui/date-components/issues/190)) ([c4fb393](https://github.com/gravity-ui/date-components/commit/c4fb39309be00a1f3f865b43a66c80ef79d505b6))
* **RelativeRangeDatePicker:** allow apply presets immediately ([#196](https://github.com/gravity-ui/date-components/issues/196)) ([61a9268](https://github.com/gravity-ui/date-components/commit/61a92681e94efb8c1eedb2256cef4a762d80d910))

## [3.1.1](https://github.com/gravity-ui/date-components/compare/v3.1.0...v3.1.1) (2025-06-05)


### Bug Fixes

* **DateField:** unpredictable behavior on typing zeros ([#192](https://github.com/gravity-ui/date-components/issues/192)) ([8ca2117](https://github.com/gravity-ui/date-components/commit/8ca2117fabf9a04c6f4b30ffb4c310c26d4e1e0e))

## [3.1.0](https://github.com/gravity-ui/date-components/compare/v3.0.3...v3.1.0) (2025-04-22)


### Features

* **RelativeRangeDatePicker:** added interactive tooltip and header ([#178](https://github.com/gravity-ui/date-components/issues/178)) ([3ea92ad](https://github.com/gravity-ui/date-components/commit/3ea92ad3c4355a89f92cc15612ccdc1c935122e2))
* **RelativeRangeDatePicker:** export getRelativeRangeDatePickerPresetTitle helper ([#182](https://github.com/gravity-ui/date-components/issues/182)) ([b8fc335](https://github.com/gravity-ui/date-components/commit/b8fc3357213c377eca28cb6fcb176f0bdb7bc194))


### Bug Fixes

* **DateField:** fix pasting string from clipboard with duplicate spaces ([#183](https://github.com/gravity-ui/date-components/issues/183)) ([e51759f](https://github.com/gravity-ui/date-components/commit/e51759f980425e355b257a25eb490f0c9247279d))

## [3.0.3](https://github.com/gravity-ui/date-components/compare/v3.0.2...v3.0.3) (2025-03-31)


### Bug Fixes

* correctly close relative pickers dialogs ([#180](https://github.com/gravity-ui/date-components/issues/180)) ([945b8b5](https://github.com/gravity-ui/date-components/commit/945b8b552869fb71036926eeedc8edc42e4aee1b))

## [3.0.2](https://github.com/gravity-ui/date-components/compare/v3.0.1...v3.0.2) (2025-03-13)


### Bug Fixes

* **Calendar:** apply the provided className and style ([#175](https://github.com/gravity-ui/date-components/issues/175)) ([1284cd7](https://github.com/gravity-ui/date-components/commit/1284cd7afe2a7bb61af9d9e7357fc0e9af26817e))

## [3.0.1](https://github.com/gravity-ui/date-components/compare/v3.0.0...v3.0.1) (2025-02-10)


### Bug Fixes

* validations templates phrases for ru ([#172](https://github.com/gravity-ui/date-components/issues/172)) ([aea37f9](https://github.com/gravity-ui/date-components/commit/aea37f953e08dd7e55e6f1a3ed818262f209c62b))

## [3.0.0](https://github.com/gravity-ui/date-components/compare/v2.12.0...v3.0.0) (2025-02-07)


### ⚠ BREAKING CHANGES

* streamline relative range date picker dialog props, extract picker form
* update to uikit 7

### Features

* add i18n keysets types ([225a190](https://github.com/gravity-ui/date-components/commit/225a1904f60905485d5d573b7704431207fd95e7))
* **Pickers:** add popup style/positioning props ([fac625d](https://github.com/gravity-ui/date-components/commit/fac625dbb61640ff0a929289a6ea23e26bca1a31))
* streamline relative range date picker dialog props, extract picker form ([0fa205d](https://github.com/gravity-ui/date-components/commit/0fa205d87b8119e4c79853ae24db43ea32028ab4))
* update to uikit 7 ([52272a2](https://github.com/gravity-ui/date-components/commit/52272a2904ff11e6d9b748d5cb16d37cfb7d4b82))

## [2.12.0](https://github.com/gravity-ui/date-components/compare/v2.11.0...v2.12.0) (2025-01-27)


### Features

* **RelativeRangeDatePickerDialog:** allow disable focus trap ([#167](https://github.com/gravity-ui/date-components/issues/167)) ([984deb4](https://github.com/gravity-ui/date-components/commit/984deb489976ef32cc58e94938db9c7240edb188))
* support quarters, show callendar according to format ([#164](https://github.com/gravity-ui/date-components/issues/164)) ([58ff5d8](https://github.com/gravity-ui/date-components/commit/58ff5d8e7aae97f3ab6322ed5449d58a9ced10e7))


### Features

* **RangeDateSelection:** add new component ([#132](https://github.com/gravity-ui/date-components/issues/132)) ([0f10d44](https://github.com/gravity-ui/date-components/commit/0f10d44e4d1a37ee3ea0f6de863d1927ee9e4570))

## [2.10.3](https://github.com/gravity-ui/date-components/compare/v2.10.2...v2.10.3) (2024-10-30)


### Bug Fixes

* use DateTime instance method isValid ([#151](https://github.com/gravity-ui/date-components/issues/151)) ([4dba903](https://github.com/gravity-ui/date-components/commit/4dba903b973d2c65fc493505ee5f5adcbdca40cb))

## [2.10.2](https://github.com/gravity-ui/date-components/compare/v2.10.1...v2.10.2) (2024-10-07)


### Bug Fixes

* **Calendar:** should show days and weekdays in current lang and selected timezone ([#149](https://github.com/gravity-ui/date-components/issues/149)) ([b012151](https://github.com/gravity-ui/date-components/commit/b01215100cd49484fd799d073c6ae0609d82b011))

## [2.10.1](https://github.com/gravity-ui/date-components/compare/v2.10.0...v2.10.1) (2024-09-20)


### Bug Fixes

* **RelativeRangeDatePicker:** export RelativeRangeDatePickerProps ([#146](https://github.com/gravity-ui/date-components/issues/146)) ([a3396b1](https://github.com/gravity-ui/date-components/commit/a3396b10fb3f3466716fac3db59f687736bd3ce8))

## [2.10.0](https://github.com/gravity-ui/date-components/compare/v2.9.0...v2.10.0) (2024-09-18)


### Features

* **RelativeRangeDatePicker:** add renderControl props ([#144](https://github.com/gravity-ui/date-components/issues/144)) ([d389eea](https://github.com/gravity-ui/date-components/commit/d389eeace08b3bec750b292c004058008fb96efd))

## [2.9.0](https://github.com/gravity-ui/date-components/compare/v2.8.3...v2.9.0) (2024-08-23)


### Features

* **Calendar:** add isWeekend prop ([#141](https://github.com/gravity-ui/date-components/issues/141)) ([b97fc99](https://github.com/gravity-ui/date-components/commit/b97fc994e97f5d723e3afa08ee5774b56beb1441))


### Bug Fixes

* **Calendar:** always render dates with current locale ([#142](https://github.com/gravity-ui/date-components/issues/142)) ([3767684](https://github.com/gravity-ui/date-components/commit/37676845500c1b8f62c3f2e88765220aa8ab30c2))
* set readonly attribute on inputs ([#139](https://github.com/gravity-ui/date-components/issues/139)) ([a34501d](https://github.com/gravity-ui/date-components/commit/a34501d57b1faed1d39f9de03ee25b453959e10c))

## [2.8.3](https://github.com/gravity-ui/date-components/compare/v2.8.2...v2.8.3) (2024-08-21)


### Bug Fixes

* remove type field from package.json ([#135](https://github.com/gravity-ui/date-components/issues/135)) ([4122eb9](https://github.com/gravity-ui/date-components/commit/4122eb90ec7e385aead8ef53c6f9a606a5fad4d8))

## [2.8.2](https://github.com/gravity-ui/date-components/compare/v2.8.1...v2.8.2) (2024-08-14)


### Bug Fixes

* **a11y:** set role and aria attributes for pickers ([#128](https://github.com/gravity-ui/date-components/issues/128)) ([5155e18](https://github.com/gravity-ui/date-components/commit/5155e1884e264d3b79db34cda966836fe9ebfc18))
* **DatePicker:** select initial date in mobile picker ([#127](https://github.com/gravity-ui/date-components/issues/127)) ([3fb09fe](https://github.com/gravity-ui/date-components/commit/3fb09fe331f54b5ba8abef43ecc0d37aa4637e08))
* **RelativeRangeDatePicker:** last period preset title ([#130](https://github.com/gravity-ui/date-components/issues/130)) ([ae3dd3c](https://github.com/gravity-ui/date-components/commit/ae3dd3c31efd564647b06558cbb5b41e8e53e565))

## [2.8.1](https://github.com/gravity-ui/date-components/compare/v2.8.0...v2.8.1) (2024-08-05)


### Bug Fixes

* do not crash due to incorrect format ([#124](https://github.com/gravity-ui/date-components/issues/124)) ([690337c](https://github.com/gravity-ui/date-components/commit/690337caa5738bfbd633b8e13f5cc04fbf2d3ac6))

## [2.8.0](https://github.com/gravity-ui/date-components/compare/v2.7.1...v2.8.0) (2024-07-16)


### Features

* **RelativePickers:** add onOpenChange event handler ([#118](https://github.com/gravity-ui/date-components/issues/118)) ([8270119](https://github.com/gravity-ui/date-components/commit/82701198fe5c3bac1342356b2c6b412b86bfb895))


### Bug Fixes

* **RelativeRangeDatePicker:** correctly close picker popup inside dialog ([#117](https://github.com/gravity-ui/date-components/issues/117)) ([f122950](https://github.com/gravity-ui/date-components/commit/f1229508a9091864d753a613c75af858f7ca81c2))

## [2.7.1](https://github.com/gravity-ui/date-components/compare/v2.7.0...v2.7.1) (2024-07-12)


### Bug Fixes

* **RelativeRangeDatePicker:** pass popupClassName into popup component ([#113](https://github.com/gravity-ui/date-components/issues/113)) ([c7860b5](https://github.com/gravity-ui/date-components/commit/c7860b59fab18c35ef518fd6d19bbf5177a8439d))

## [2.7.0](https://github.com/gravity-ui/date-components/compare/v2.6.0...v2.7.0) (2024-07-10)


### Features

* **RelativeRangeDatePicker:** add RelativeRangeDatePickerValue public type ([#107](https://github.com/gravity-ui/date-components/issues/107)) ([137a3d4](https://github.com/gravity-ui/date-components/commit/137a3d46bf89bf696adfad0840756cbfdeca6988))
* **RelativeRangeDatePicker:** export default presets ([#108](https://github.com/gravity-ui/date-components/issues/108)) ([95b9b4d](https://github.com/gravity-ui/date-components/commit/95b9b4deace290d09e34a55dea752355df24443c))


### Bug Fixes

* **Pickers:** extract time format in pickers from format props ([#102](https://github.com/gravity-ui/date-components/issues/102)) ([9006c8f](https://github.com/gravity-ui/date-components/commit/9006c8fa9e54ad98b259bbbbe5d45cc57246f535))
* **RelativePickers:** always open popup on click on input ([#105](https://github.com/gravity-ui/date-components/issues/105)) ([27390e5](https://github.com/gravity-ui/date-components/commit/27390e59e924d316afe4829d06e5b895b2f026ad))
* **RelativeRangeDatePicker:** close popup on outside click after switch browser tabs ([#98](https://github.com/gravity-ui/date-components/issues/98)) ([e7ac61b](https://github.com/gravity-ui/date-components/commit/e7ac61be417eef64ca15ee85bc819d2debc0ba38))
* **RelativeRangeDatePicker:** close popup on select preset ([#111](https://github.com/gravity-ui/date-components/issues/111)) ([695bc2c](https://github.com/gravity-ui/date-components/commit/695bc2c2e3ddf51139a089bf3d7615bd5ab6b173))
* **RelativeRangeDatePicker:** do not show offset for default timezone ([#112](https://github.com/gravity-ui/date-components/issues/112)) ([c95cbc2](https://github.com/gravity-ui/date-components/commit/c95cbc2ed9d788af6a4a5554029601ac0b5b6025))
* **RelativeRangeDatePicker:** preset popup padding ([#91](https://github.com/gravity-ui/date-components/issues/91)) ([873703f](https://github.com/gravity-ui/date-components/commit/873703fc5e7dda129abd24f174f0654d40182c29))
* **RelativeRangeDatePicker:** transparent caret in the main input ([#104](https://github.com/gravity-ui/date-components/issues/104)) ([29016df](https://github.com/gravity-ui/date-components/commit/29016df042baf6cb7d9ce5b4e582382cd171201c))

## [2.6.0](https://github.com/gravity-ui/date-components/compare/v2.5.0...v2.6.0) (2024-06-28)


### Features

* **DatePicker, RangeDatePicker:** add popup trigger props ([#89](https://github.com/gravity-ui/date-components/issues/89)) ([5139151](https://github.com/gravity-ui/date-components/commit/5139151f89c07f1f281e725f8f95a80015323417))


### Bug Fixes

* **RelativeRangeDatePicker:** set id on input ([#94](https://github.com/gravity-ui/date-components/issues/94)) ([f54f1b9](https://github.com/gravity-ui/date-components/commit/f54f1b912f6e58c85d8bcb3d6978103704a68c3a))

## [2.5.0](https://github.com/gravity-ui/date-components/compare/v2.4.0...v2.5.0) (2024-06-18)


### Features

* support form ([#85](https://github.com/gravity-ui/date-components/issues/85)) ([957aff4](https://github.com/gravity-ui/date-components/commit/957aff419999c7a978ceacfdea338ddd4c6a997c))
* support RSC ([#80](https://github.com/gravity-ui/date-components/issues/80)) ([a7724dc](https://github.com/gravity-ui/date-components/commit/a7724dc8f3dded9278ee075553e2824e442052e8))
* update @gravity-ui/date-utils to v2.5.1 ([#78](https://github.com/gravity-ui/date-components/issues/78)) ([5148679](https://github.com/gravity-ui/date-components/commit/5148679012c0c33af1f7fd1c92abbeeb8761326a))


### Bug Fixes

* update @gravity-ui/date-utils to v2.5.3 ([#86](https://github.com/gravity-ui/date-components/issues/86)) ([4f8a22e](https://github.com/gravity-ui/date-components/commit/4f8a22e8218c4ffc0a5650d894ab36ce9d707797))

## [2.4.0](https://github.com/gravity-ui/date-components/compare/v2.3.1...v2.4.0) (2024-05-15)


### Features

* **RelativeRangeDatePicker:** remove dates hint  ([#75](https://github.com/gravity-ui/date-components/issues/75)) ([88cbce0](https://github.com/gravity-ui/date-components/commit/88cbce0f28410677d34a7327963c5e725ef62846))

## [2.3.1](https://github.com/gravity-ui/date-components/compare/v2.3.0...v2.3.1) (2024-05-13)


### Bug Fixes

* **RelativeRangeDatePicker:** correctly close popup on click outside ([#71](https://github.com/gravity-ui/date-components/issues/71)) ([6175356](https://github.com/gravity-ui/date-components/commit/61753562490cf40ce7245d839712cf2eac607a82))

## [2.3.0](https://github.com/gravity-ui/date-components/compare/v2.2.1...v2.3.0) (2024-04-15)


### Features

* **RelativeDate:** support custom relative date input parser ([#65](https://github.com/gravity-ui/date-components/issues/65)) ([f0036ff](https://github.com/gravity-ui/date-components/commit/f0036ff2ae49f4ffe4d219520580e06604bc236f))

## [2.2.1](https://github.com/gravity-ui/date-components/compare/v2.2.0...v2.2.1) (2024-03-29)


### Bug Fixes

* **RangeDatePicker:** add component export ([#62](https://github.com/gravity-ui/date-components/issues/62)) ([9cc9915](https://github.com/gravity-ui/date-components/commit/9cc991586f97b397e167dd7efe4fafa25a055ae6))

## [2.2.0](https://github.com/gravity-ui/date-components/compare/v2.1.0...v2.2.0) (2024-03-27)


### Features

* add a new range date picker component ([#47](https://github.com/gravity-ui/date-components/issues/47)) ([ce19b43](https://github.com/gravity-ui/date-components/commit/ce19b43950dedc6e039867825974aee126594d0f))


### Bug Fixes

* correctly change date when switching day period ([#60](https://github.com/gravity-ui/date-components/issues/60)) ([43dc35a](https://github.com/gravity-ui/date-components/commit/43dc35a0db06137d7b64cb372850309e20d06adf))

## [2.1.0](https://github.com/gravity-ui/date-components/compare/v2.0.1...v2.1.0) (2024-03-26)


### Features

* **Calendar:** improve a11y ([#59](https://github.com/gravity-ui/date-components/issues/59)) ([082db0f](https://github.com/gravity-ui/date-components/commit/082db0f286a596bcb0de98cf0009ba013ff44648))
* **DatePicker:** show clock icon if select only time ([#57](https://github.com/gravity-ui/date-components/issues/57)) ([5400b90](https://github.com/gravity-ui/date-components/commit/5400b904591df28520ee89e289edf7093f5012bd))

## [2.0.1](https://github.com/gravity-ui/date-components/compare/v2.0.0...v2.0.1) (2024-02-26)


### Bug Fixes

* **build:** fix declarations generation ([#55](https://github.com/gravity-ui/date-components/issues/55)) ([dff7b25](https://github.com/gravity-ui/date-components/commit/dff7b259dc0637dae30215f0b5cc8dd67df48539))

## [2.0.0](https://github.com/gravity-ui/date-components/compare/v1.6.0...v2.0.0) (2024-02-26)


### ⚠ BREAKING CHANGES

* update to @gravity-ui/uikit 6 ([#49](https://github.com/gravity-ui/date-components/issues/49))
* update date-utils ([#25](https://github.com/gravity-ui/date-components/issues/25))

### Features

* add a new range date field component ([#32](https://github.com/gravity-ui/date-components/issues/32)) ([041d5bc](https://github.com/gravity-ui/date-components/commit/041d5bcde226e0a9c981e5fe3faff78a40e68721))
* add RelativeRangeDatePicker component ([af74354](https://github.com/gravity-ui/date-components/commit/af743548fb2a92c724d7ff184e976e6adf3fc1d9))
* **DateField:** add hidden input for native form submissition ([810f06c](https://github.com/gravity-ui/date-components/commit/810f06c3a815bc00d62830d77f7250a61643a004))
* export RangeValue type from the library ([#50](https://github.com/gravity-ui/date-components/issues/50)) ([6828c6e](https://github.com/gravity-ui/date-components/commit/6828c6e556d2f419276f9ea1f9f0f32c7baac44d))
* **RelativeDateField:** add roundUp prop ([6a73684](https://github.com/gravity-ui/date-components/commit/6a7368498c9690c2053fc2c6ccf04586481afce5))
* **timezone:** use timeZone prop to show values ([#36](https://github.com/gravity-ui/date-components/issues/36)) ([d87923e](https://github.com/gravity-ui/date-components/commit/d87923ec78dbb1f129ddcb01907cf08b42eb58bd))
* update to @gravity-ui/uikit 6 ([#49](https://github.com/gravity-ui/date-components/issues/49)) ([7f6ef01](https://github.com/gravity-ui/date-components/commit/7f6ef01427736c278a53f22d47ce36f3f09c0fb5))


### Bug Fixes

* accept events handlers with custom targets ([#45](https://github.com/gravity-ui/date-components/issues/45)) ([2a28389](https://github.com/gravity-ui/date-components/commit/2a2838938755ecd2a8db5d0de999d805a8dac897))
* **DateField:** correctly manage format changing ([cad9a7e](https://github.com/gravity-ui/date-components/commit/cad9a7e5a1e4bb7a7a7690ae0a134ea5a2d62104))
* **MobileCalendar:** fix trigger click area on iOS ([e252c31](https://github.com/gravity-ui/date-components/commit/e252c316c270f8cc8b47c43213adcf128f3b0f80))
* update date-utils ([#25](https://github.com/gravity-ui/date-components/issues/25)) ([76422ef](https://github.com/gravity-ui/date-components/commit/76422ef323569640a8b7e16907614e1525c0295c))

## [1.6.0](https://github.com/gravity-ui/date-components/compare/v1.5.0...v1.6.0) (2024-02-21)


### Features

* **Relative components:** Add description in README ([#48](https://github.com/gravity-ui/date-components/issues/48)) ([b91027a](https://github.com/gravity-ui/date-components/commit/b91027adf6d4949022aabfdffa7fd197f5edba66))

## [1.5.0](https://github.com/gravity-ui/date-components/compare/v1.4.0...v1.5.0) (2024-02-06)


### Features

* **DatePicker:** add description in README ([#43](https://github.com/gravity-ui/date-components/issues/43)) ([7a4a1dc](https://github.com/gravity-ui/date-components/commit/7a4a1dc0c25a0f0031cea0f837069bf7bc58218f))

## [1.4.0](https://github.com/gravity-ui/date-components/compare/v1.3.0...v1.4.0) (2024-02-02)


### Features

* **RangeCalendar:** add description for RangeCalendar ([#40](https://github.com/gravity-ui/date-components/issues/40)) ([6fed701](https://github.com/gravity-ui/date-components/commit/6fed701e7f4b1c84549dd0148926153c413a65ab))

## [1.3.0](https://github.com/gravity-ui/date-components/compare/v1.2.0...v1.3.0) (2024-01-30)


### Features

* **Calendar:** add README for Calendar ([#38](https://github.com/gravity-ui/date-components/issues/38)) ([95226dc](https://github.com/gravity-ui/date-components/commit/95226dcd8610eb4012ab73a9785419563554d078))

## [1.2.0](https://github.com/gravity-ui/date-components/compare/v1.1.1...v1.2.0) (2024-01-26)


### Features

* **DateField:** add component's description in README ([#35](https://github.com/gravity-ui/date-components/issues/35)) ([e8a015e](https://github.com/gravity-ui/date-components/commit/e8a015e4c0341f25eec0c944101ccf648bb72211))
* **DateField:** support rtl ([#28](https://github.com/gravity-ui/date-components/issues/28)) ([0d7bd16](https://github.com/gravity-ui/date-components/commit/0d7bd16b1fa740960679755c74e7a011692c196a))


### Bug Fixes

* **Calendar:** prevent default behaviour on navigation ([#26](https://github.com/gravity-ui/date-components/issues/26)) ([5a9c51f](https://github.com/gravity-ui/date-components/commit/5a9c51fe10de8b8652196bcb2bcc22015cbf9d4b))

## [1.1.1](https://github.com/gravity-ui/date-components/compare/v1.1.0...v1.1.1) (2023-11-20)


### Bug Fixes

* correctly control popup open state in pickers ([#17](https://github.com/gravity-ui/date-components/issues/17)) ([3af332f](https://github.com/gravity-ui/date-components/commit/3af332ffddbe50d40c2260558d8d15fcc0b2a574))
* **DateField:** change field with numbers keys in Firefox ([#21](https://github.com/gravity-ui/date-components/issues/21)) ([0872c11](https://github.com/gravity-ui/date-components/commit/0872c114cb27324939b52ecfcb5e5d6c35de3b11))
* **DateField:** correctly work with 2-digits years ([#22](https://github.com/gravity-ui/date-components/issues/22)) ([0d23300](https://github.com/gravity-ui/date-components/commit/0d23300fa9f4eed7547eb3744b84c8ec4e9c13d8))
* **RangeCalendar:** select dates only on a minimum mode ([#18](https://github.com/gravity-ui/date-components/issues/18)) ([b59477a](https://github.com/gravity-ui/date-components/commit/b59477a27c2187299524cd2e186f4e267444168a))

## [1.1.0](https://github.com/gravity-ui/date-components/compare/v1.0.0...v1.1.0) (2023-11-02)


### Features

* **Calendar:** allow to controll available modes (days, months, quartes, years) ([ee6e797](https://github.com/gravity-ui/date-components/commit/ee6e797dfef9692bd120df281df7aeef3b7c083a))
* **Calendar:** respects prefers-reduced-motion: reduce ([#13](https://github.com/gravity-ui/date-components/issues/13)) ([cbd4016](https://github.com/gravity-ui/date-components/commit/cbd4016292e67c42a6f51ce2ed6be926bd59c148))
* **DatePicker, RelativeDatePicker:** allow to render custom calendar ([2bc50b6](https://github.com/gravity-ui/date-components/commit/2bc50b69a0c35fef8fd7971c4bcb30752f16ba6b))

## 1.0.0 (2023-08-06)


### Features

* **Calendar:** add new component ([#1](https://github.com/gravity-ui/date-components/issues/1)) ([c0b7776](https://github.com/gravity-ui/date-components/commit/c0b7776e58eec876af891f5cb9d59874384edcc0))
* **RangeCalendar:** add new component ([965e416](https://github.com/gravity-ui/date-components/commit/965e4164cbfe5b2cc0d633ce294c7aa32bbd09cd))
* **DateField:** add new component ([8ff3f2c](https://github.com/gravity-ui/date-components/commit/8ff3f2c7e1214e65726c18be14689f8bc2b9edab))
* **DatePicker:** add new commponent ([48c41fb](https://github.com/gravity-ui/date-components/commit/48c41fbdceffe7383a8eb11dcfdaaedeb1253146))
* **RelativeDateField:** add new component ([3346fc7](https://github.com/gravity-ui/date-components/commit/3346fc7df064da04b5d04761d6a4f5a47009aefe))
* **RelativeDatePicker:** add new component ([849b6ca](https://github.com/gravity-ui/date-components/commit/849b6ca2fa27a44d99e95fb49d0e65c39de34f75))
