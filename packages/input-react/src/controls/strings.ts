// Every word the controls screen shows, behind a key with an English default, so a host can
// rename or translate anything through a map or a lookup function. Mode, group and action labels
// fall back to the catalog's (`mode.<id>`, `group.<id>`, `action.<id>`, `side.<action>`).

/** Host strings: a partial map, or a lookup returning undefined for "use the default". */
export type ControlSettingsStrings =
  | Partial<Record<string, string>>
  | ((key: string, params?: Readonly<Record<string, string | number>>) => string | undefined);

/** The fixed keys and their English text. `{name}` placeholders are filled from params. */
export const CONTROL_SETTINGS_TEXT: Readonly<Record<string, string>> = {
  title: 'Controls',
  'toolbar.undo': 'Undo',
  'toolbar.redo': 'Redo',
  'toolbar.resetMode': 'Reset {mode}',
  'toolbar.resetAll': 'Reset all controls',
  'toolbar.confirmResetAll': 'Reset every key and controller to the defaults?',
  'modes.label': 'Mode',
  'modes.advanced': 'Advanced',
  'keyboard.progressive': 'Progressive movement keys',
  'keyboard.progressiveHint':
    'With Caps Lock on, or Shift held in an aircraft, W A S D and Q/E move the stick, wheel, pedals or walk a little at a time: it stays where you let go, and a quick tap eases it back to centre. Otherwise keys push all the way and spring back.',
  'search.label': 'Search actions',
  'search.empty': 'No action matches “{query}”.',
  'group.more': 'More',
  'group.moreCount': 'Show {count} more',
  'row.add': 'Add a binding for {action}',
  'row.unbound': 'Not bound',
  'row.keysFor': '{side}:',
  'chip.key': 'Key {key}',
  'chip.control': '{device}: {control}',
  'chip.direction.negative': 'one way',
  'chip.direction.positive': 'other way',
  'chip.edit': 'Edit {binding}',
  'chip.remove': 'Remove',
  'chip.reverse': 'Reverse',
  'chip.deadZone': 'Dead zone',
  'chip.curve': 'Response curve',
  'chip.curveHint': '1 is linear; above 1 is gentler near the centre.',
  'chip.threshold': 'Press point',
  'chip.done': 'Done',
  'chip.calibrate': 'Calibrate this control',
  'capture.title': 'Binding {action}',
  'capture.prompt.button': 'Press a key or a controller button, or move a control.',
  'capture.prompt.axis': 'Move a stick or lever toward {side}, press a key, or push a hat.',
  'capture.prompt.axisSecond': 'Now press the key or button for {side}.',
  'capture.prompt.lever': 'Move a lever or pedal to full.',
  'capture.prompt.axisSingle': 'Move a control toward {side}.',
  'capture.cancel': 'Cancel',
  'capture.escape': 'Escape cancels.',
  'capture.cannot': '{control} cannot drive {action}: choose a lever or pedal.',
  'capture.conflict': '{binding} already drives {other}.',
  'capture.replace': 'Use it for {action} only',
  'capture.keepBoth': 'Keep both',
  'capture.keyConflict': '{key} already drives {other} in {mode}.',
  'capture.moveKey': 'Move {key} here',
  'devices.title': 'Devices',
  'devices.keyboard': 'Keyboard and mouse',
  'devices.none': 'No controller detected yet.',
  'devices.connected': 'Connected',
  'devices.disconnected': 'Not connected',
  'devices.status.verified': 'Recognized',
  'devices.status.confirm': 'Check its controls',
  'devices.status.custom': 'Set up on this browser',
  'devices.status.standard': 'Gamepad',
  'devices.status.unknown': 'Not set up yet',
  'devices.help.summary': 'Can’t see your controller?',
  'devices.help.body':
    'Browsers hide a controller until it sends input while this page is open: press one of its buttons or move a control. If your system lists the controller but it never appears here, restart the browser; reloading the page does not make it look again.',
  'devices.blocked':
    'Controller access is blocked by the browser or the page that embeds this one.',
  'devices.unavailable':
    'This browser does not expose game controllers. Use HTTPS (or localhost) in a browser with the Gamepad API.',
  'device.back': 'Back to actions',
  'device.kind.gamepad': 'Gamepad',
  'device.kind.flight-gamepad': 'Flight controller',
  'device.kind.stick': 'Flight stick',
  'device.kind.yoke': 'Yoke',
  'device.kind.throttle': 'Throttle quadrant',
  'device.kind.hotas': 'Stick and throttle',
  'device.kind.pedals': 'Rudder pedals',
  'device.kind.wheel': 'Racing wheel',
  'device.kind.panel': 'Switch panel',
  'device.kind.other': 'Controller',
  'device.about.verified': 'Molen knows this {kind}: its controls are mapped to what they are for.',
  'device.about.confirm':
    'Molen knows this {kind} from its specifications. Check its controls once so they map to what they are for.',
  'device.about.custom': 'You set up this {kind} on this browser.',
  'device.about.standard': 'A standard gamepad: Molen’s default controls fit it.',
  'device.about.unknown':
    'Molen does not know this controller yet. Set it up to map its levers and switches to what they are for.',
  'device.check': 'Check its controls',
  'device.setup': 'Set up this controller',
  'device.setupAgain': 'Set it up again',
  'device.recommended': 'Use the recommended mapping',
  'device.reset': 'Forget my changes to this controller',
  'device.report': 'Copy controller report',
  'device.reportCopied': 'Controller report copied. Share it to add this controller to Molen.',
  'device.reportFailed': 'Copy failed; the report is shown below.',
  'device.controls': 'Its controls',
  'device.drives': '{mode}: {actions}',
  'device.spare': 'Other axes and buttons ({count}): they light up when used',
  'device.drivesNothing': 'nothing',
  'device.calibrate': 'Calibrate',
  'device.calibrating': 'Move {control} through its whole travel, then save.',
  'device.calibrateSave': 'Save calibration',
  'device.calibrateClear': 'Clear calibration',
  'device.calibrateCancel': 'Cancel',
  'device.value': 'Live value',
  'setup.title': 'Set up {device}',
  'setup.kind': 'What kind of controller is it?',
  'setup.start': 'Start',
  'setup.step': 'Step {index} of {count}',
  'setup.found': 'Found: {control}.',
  'setup.following': 'Following {control}…',
  'setup.waiting': 'Waiting for you to move it…',
  'setup.next': 'Next',
  'setup.skip': 'Skip',
  'setup.back': 'Back',
  'setup.retry': 'Try again',
  'setup.cancel': 'Cancel',
  'setup.finish': 'Save setup',
  'setup.done': 'Setup saved. Its controls now drive what they are for.',
  'setup.summary': 'Found {count} controls.',
  'setup.prompt.roll': 'Move {label} left, then right, then let it centre.',
  'setup.prompt.pitch': 'Push {label} forward, then pull it back, then let it centre.',
  'setup.prompt.yaw': 'Press the left side of {label}, then the right, then let it centre.',
  'setup.prompt.steer': 'Turn {label} left, then right, then let it centre.',
  'setup.prompt.trim': 'Roll {label} nose-down, then nose-up.',
  'setup.prompt.look-x': 'Move {label} left, then right.',
  'setup.prompt.look-y': 'Move {label} up, then down.',
  'setup.prompt.power': 'Move {label} to full power and hold it there.',
  'setup.prompt.propeller': 'Move {label} to full (high RPM) and hold it there.',
  'setup.prompt.mixture': 'Move {label} to full rich and hold it there.',
  'setup.prompt.flaps': 'Move {label} to full flaps and hold it there.',
  'setup.prompt.vector': 'Move {label} to vertical thrust and hold it there.',
  'setup.prompt.brake': 'Press {label} all the way and hold it.',
  'setup.prompt.brake-left': 'Press {label} all the way and hold it.',
  'setup.prompt.brake-right': 'Press {label} all the way and hold it.',
  'setup.prompt.accelerator': 'Press {label} all the way and hold it.',
  'setup.prompt.clutch': 'Press {label} all the way and hold it.',
  'setup.prompt.look': 'Push {label} up.',
  'setup.prompt.hat': 'Push {label} up.',
  'setup.prompt.gear-down': 'Put {label} down.',
  'setup.prompt.gear-up': 'Put {label} up.',
  'setup.prompt.centered': 'Move {label} one way, then the other, then let it centre.',
  'setup.prompt.lever': 'Move {label} to its far end and hold it there.',
  'setup.prompt.switch': 'Flip {label}.',
  'setup.prompt.button': 'Press {label}.',
  'advanced.title': 'Raw profile for {mode}',
  'advanced.about':
    'Edit every binding by axis and button number. While a raw profile is in use, recognized controllers and the rows above no longer change {mode}.',
  'advanced.use': 'Edit the raw profile',
  'advanced.back': 'Go back to guided mapping',
  'status.saved': 'Saved.',
  'meter.label': '{action}: {value}',
};

function fill(text: string, params: Readonly<Record<string, string | number>> | undefined): string {
  if (params === undefined) return text;
  return text.replace(/\{(\w[\w-]*)\}/g, (whole, name: string) =>
    params[name] === undefined ? whole : String(params[name]),
  );
}

/**
 * Look a string up: host strings, then English, then `fallback` (a catalog label), then the key.
 */
export function controlSettingsText(
  key: string,
  strings: ControlSettingsStrings | undefined,
  params?: Readonly<Record<string, string | number>>,
  fallback?: string,
): string {
  const host =
    typeof strings === 'function'
      ? strings(key, params)
      : strings === undefined
        ? undefined
        : strings[key];
  return fill(host ?? CONTROL_SETTINGS_TEXT[key] ?? fallback ?? key, params);
}
