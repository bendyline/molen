// @bendyline/molen-client/navigation — camera navigation for hosts that own their own frame
// loop: orbit (map-style), free flight, first-person walking with capsule collision against
// streamed geometry, and a chase camera; plus one input model spanning keyboard, gamepad, pointer
// gestures and an on-screen touch stick. Controllers are plain objects advanced with
// `update(dt, input, environment)` that return a camera pose; nothing here attaches to `window`.

export {
  applyCameraLookDelta,
  type CameraOrientation,
  cameraForward,
  cameraPlanarForward,
  cameraRight,
  MAX_LOOK_PITCH,
  type NavigationVector,
  orientationFromDirection,
  viewNeedsImmediateUpdate,
} from './navigation/camera-math';
export { CollisionTree } from './navigation/collision-tree';
export {
  createNavigationControls,
  type NavigationControls,
  type NavigationControlsOptions,
} from './navigation/controls';
export { FlyController, type FlyControllerOptions } from './navigation/fly';
export {
  AIRCRAFT_FLYBY,
  collisionObstruction,
  FlybyCamera,
  type FlybySight,
  type FlybyTuning,
  VEHICLE_FLYBY,
  WALKER_FLYBY,
} from './navigation/flyby-camera';
export {
  FollowController,
  type FollowControllerOptions,
  type FollowSubject,
} from './navigation/follow';
export {
  idleNavigationInput,
  NAVIGATION_ACTIONS,
  type NavigationInput,
  NavigationInputSource,
  type NavigationInputSourceOptions,
  type NavigationKeyTarget,
  type NavigationProfileName,
  navigationInputProfiles,
  type PilotInput,
  PROGRESSIVE_KEY_AXES,
  PROGRESSIVE_MODIFIER_KEYS,
} from './navigation/input-source';
export { preventTextSelection, type StyledSurface } from './navigation/no-select';
export {
  type NavigationEnvironment,
  type NavigationPose,
  OrbitController,
  type OrbitControllerOptions,
  type OrbitFlyToOptions,
  type OrbitState,
} from './navigation/orbit';
export {
  type NavigationGestures,
  NavigationPointer,
  type NavigationPointerEvent,
  type NavigationPointerOptions,
  type NavigationPointerSurface,
  type NavigationWheelEvent,
} from './navigation/pointer';
export {
  PROGRESSIVE_KEY_RATE,
  PROGRESSIVE_RECENTER_RATE,
  PROGRESSIVE_TAP_MS,
  type ProgressiveAxis,
  type ProgressiveAxisKeys,
  type ProgressiveKeyState,
  ProgressiveKeys,
  type ProgressiveKeysTuning,
  type ProgressiveStep,
} from './navigation/progressive-keys';
export {
  createTouchJoystick,
  type TouchJoystick,
  type TouchJoystickOptions,
  TouchStick,
  type TouchStickOptions,
} from './navigation/touch-joystick';
export {
  createTouchButtonZone,
  createTouchLeverZone,
  type TouchButtonZoneOptions,
  TouchLever,
  type TouchLeverOptions,
  type TouchLeverZoneOptions,
  type TouchZone,
  type TouchZoneRect,
} from './navigation/touch-lever';
export {
  VIEW_ZOOM_DEFAULTS,
  VIEW_ZOOM_MAX,
  VIEW_ZOOM_MIN,
  ViewZoom,
  type ViewZoomView,
  zoomedFov,
} from './navigation/view-zoom';
export { WalkCollision, type WalkCollisionOptions } from './navigation/walk-collision';
export {
  CLIMB_OUT_RISE,
  RUN_SPEED,
  SWIM_DEPTH,
  SWIM_SPEED,
  WALK_EYE_HEIGHT,
  WALK_PLACEMENT_RADIUS,
  WALK_SPEED,
  WALK_STEP_RISE,
  WALK_WATER_HYSTERESIS,
  WalkController,
  type WalkInput,
  type WalkPlaceOptions,
  type WalkWater,
} from './navigation/walk-controller';
