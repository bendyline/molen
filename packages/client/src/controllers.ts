// @bendyline/molen-client/controllers — one place to manage a player's controls: recognize
// game controllers from a database of descriptions, map their levers and switches to the
// actions they are for, let a player remap keys and controls per mode, and hand the host one
// settings document to store. Framework-free; `@bendyline/molen-input-react` renders it.
// The device database is a separate entry (`./controllers/database`) so it loads only when used.

export {
  type CaptureOptions,
  type ControlCapture,
  captureControlChange,
  hatDirection,
  snapshotGamepad,
} from './controllers/capture';
export {
  type ControlAction,
  type ControlActionKind,
  type ControlActionSide,
  type ControlCatalog,
  type ControlCatalogOptions,
  type ControlGroup,
  type ControlMode,
  controlActionNames,
  controlModeActions,
  controlModeProgressive,
  findControlAction,
  type HostControlAction,
  type HostControlGroup,
  hostControlKeys,
  navigationControlCatalog,
} from './controllers/catalog';
export {
  applyKeyOverrides,
  bindingRow,
  type CompileInputSettingsOptions,
  type ControlDeviceControl,
  type ControlDeviceDescription,
  type ControlDeviceStatus,
  chosenDeviceBindings,
  compileInputSettings,
  controlActionHat,
  controlBindingsFromProfile,
  type DescribeOptions,
  describeByKey,
  describeControllerDevice,
  findDeviceControl,
  rawControl,
  recommendedControlBindings,
  resolveControlBinding,
} from './controllers/compile';
export {
  type ControllerDatabase,
  type ControllerRecognition,
  controllerControlIndex,
  controllerLayoutFor,
  HID_USAGE_AXIS,
  recognizeController,
} from './controllers/database';
export {
  controllerDeviceKey,
  detectInputPlatform,
  type GamepadIdentity,
  gamepadThumbprint,
  type InputPlatform,
  type InputPlatformSource,
  parseGamepadId,
} from './controllers/identify';
export { capturedControl, controlBindingFromCapture } from './controllers/learn';
export { migrateNavigationControlsV1 } from './controllers/migrate';
export {
  type ControlDevice,
  type ControlsChange,
  type ControlsChangeSource,
  type ControlsEvent,
  type ControlsModel,
  type ControlsModelOptions,
  controlModeActionNames,
  createControlsModel,
  type EditOptions,
  emptyInputSettings,
  normalizeInputSettings,
} from './controllers/model';
export { evaluateInputProfile, keyLabel } from './controllers/preview';
export { type ControllerReport, controllerReport } from './controllers/report';
export {
  type ControllerSetup,
  type ControllerSetupExpect,
  type ControllerSetupFinding,
  type ControllerSetupOptions,
  type ControllerSetupResult,
  type ControllerSetupState,
  type ControllerSetupStep,
  confirmationSteps,
  controllerSetupSteps,
  createControllerSetup,
} from './controllers/setup';
