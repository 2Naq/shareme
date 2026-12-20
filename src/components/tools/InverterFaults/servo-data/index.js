import { SERVO_WECON_FAULTS } from "./servo-wecon";
import { SERVO_MITSUBISHI_FAULTS } from "./servo-mitsubishi";
import { SERVO_YASKAWA_FAULTS } from "./servo-yaskawa";
import { SERVO_DELTA_FAULTS } from "./servo-delta";
import {
  SERVO_PANASONIC_FAULTS,
  SERVO_OMRON_FAULTS,
} from "./servo-panasonic-omron";

export * from "./servo-types";
export { SERVO_WECON_FAULTS } from "./servo-wecon";
export { SERVO_MITSUBISHI_FAULTS } from "./servo-mitsubishi";
export { SERVO_YASKAWA_FAULTS } from "./servo-yaskawa";
export { SERVO_DELTA_FAULTS } from "./servo-delta";
export {
  SERVO_PANASONIC_FAULTS,
  SERVO_OMRON_FAULTS,
} from "./servo-panasonic-omron";

export const ALL_SERVO_FAULTS = [
  ...SERVO_WECON_FAULTS,
  ...SERVO_MITSUBISHI_FAULTS,
  ...SERVO_YASKAWA_FAULTS,
  ...SERVO_DELTA_FAULTS,
  ...SERVO_PANASONIC_FAULTS,
  ...SERVO_OMRON_FAULTS,
];
