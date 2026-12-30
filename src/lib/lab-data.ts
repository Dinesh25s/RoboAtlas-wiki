export type MachineId = "rover" | "arm" | "dog" | "drone" | "board";

export type LabPart = {
  id: string;
  machine: MachineId;
  name: string;
  category: string;
  fn: string;
  spec: string;
  stack?: string;
};

export const MACHINES: Array<{ id: MachineId; label: string; blurb: string }> = [
  { id: "rover", label: "Rover + arm", blurb: "Four driven wheels and a small arm." },
  { id: "arm", label: "6-axis arm", blurb: "Industrial arm with a parallel gripper." },
  { id: "dog", label: "Robot dog", blurb: "Twelve joint motors and four legs." },
  { id: "drone", label: "5-inch quad", blurb: "Four rotors, a flight controller, and a camera." },
  { id: "board", label: "Controller board", blurb: "Uno-style board with headers and a status LED." },
];

export const LAB_PARTS: LabPart[] = [
  { id: "chassis", machine: "rover", name: "Chassis plate", category: "Frame", fn: "The deck that carries motors, power, and the arm.", spec: "2 to 3 mm plate, about 180 g on a small rover.", stack: "linorobot2" },
  { id: "motors", machine: "rover", name: "Gear motors", category: "Drive", fn: "Turn battery power into wheel torque.", spec: "Small DC gear motors, often 3 to 6 V.", stack: "ros2-control" },
  { id: "wheels", machine: "rover", name: "Drive wheels", category: "Drive", fn: "Press onto the motor shafts. Different left and right speeds turn the rover.", spec: "About 65 mm wheels on a hobby chassis." },
  { id: "casters", machine: "rover", name: "Caster", category: "Frame", fn: "Keeps the deck level when the driven wheels steer.", spec: "One free caster or skid." },
  { id: "battery", machine: "rover", name: "Battery pack", category: "Power", fn: "Feeds the motors and, through a regulator, the controller.", spec: "Two series cells, about 7.4 V nominal." },
  { id: "switch", machine: "rover", name: "Power switch", category: "Power", fn: "Cuts the pack while you build and wire.", spec: "Rated above the motor stall current." },
  { id: "driver", machine: "rover", name: "Motor driver", category: "Power", fn: "An H-bridge that lets logic pins reverse the motors.", spec: "Dual H-bridge module, about 2 A per channel." },
  { id: "controller", machine: "rover", name: "Controller board", category: "Brain", fn: "Reads sensors and commands the driver and servos.", spec: "ATmega328-class board, 6 PWM pins.", stack: "micro-ros" },
  { id: "imu", machine: "rover", name: "IMU", category: "Sense", fn: "Measures tilt and yaw rate for a heading estimate.", spec: "3-axis gyro and accelerometer on I2C.", stack: "imu-tools" },
  { id: "sonar", machine: "rover", name: "Distance sensor", category: "Sense", fn: "Times an ultrasonic echo and converts it to range.", spec: "HC-SR04 class, 2 to 400 cm, 5 V." },
  { id: "baseServo", machine: "rover", name: "Base servo", category: "Arm", fn: "Yaws the arm on the turntable.", spec: "Metal-gear hobby servo, joint 1." },
  { id: "shoulderServo", machine: "rover", name: "Shoulder servo", category: "Arm", fn: "Lifts the upper arm and carries the most load.", spec: "Metal-gear hobby servo, joint 2." },
  { id: "upperArm", machine: "rover", name: "Upper arm link", category: "Arm", fn: "Sets the shoulder-to-elbow length.", spec: "Rigid link, about 8 to 12 cm." },
  { id: "elbowServo", machine: "rover", name: "Elbow servo", category: "Arm", fn: "Bends the forearm.", spec: "Metal-gear hobby servo, joint 3." },
  { id: "wristServo", machine: "rover", name: "Wrist servo", category: "Arm", fn: "Tilts the gripper toward the floor or the bench.", spec: "Smaller servo, joint 4." },
  { id: "gripper", machine: "rover", name: "Gripper", category: "Arm", fn: "Opens and closes on a small object.", spec: "Parallel jaw, about 0 to 100 percent open." },
  { id: "wires", machine: "rover", name: "Wiring harness", category: "Power", fn: "Routes battery power, I2C, and servo PWM lines cleanly across the deck.", spec: "Color-coded 22 AWG silicone leads and Dupont housings." },

  { id: "armBase", machine: "arm", name: "Arm base", category: "Frame", fn: "Bolts the arm to the bench and houses J1.", spec: "Fixed base, yaw joint.", stack: "moveit-2" },
  { id: "j2", machine: "arm", name: "Shoulder joint", category: "Arm", fn: "Pitches the upper arm.", spec: "J2, large torque joint." },
  { id: "upper", machine: "arm", name: "Upper arm", category: "Arm", fn: "Main reach link.", spec: "About 0.4 m on a small industrial arm." },
  { id: "j3", machine: "arm", name: "Elbow joint", category: "Arm", fn: "Folds the forearm.", spec: "J3." },
  { id: "fore", machine: "arm", name: "Forearm", category: "Arm", fn: "Second reach link.", spec: "About 0.35 m." },
  { id: "j4", machine: "arm", name: "Wrist roll", category: "Arm", fn: "Rolls the wrist.", spec: "J4." },
  { id: "j5", machine: "arm", name: "Wrist pitch", category: "Arm", fn: "Pitches the tool.", spec: "J5." },
  { id: "j6", machine: "arm", name: "Tool flange", category: "Arm", fn: "Rolls the gripper.", spec: "J6 and tool flange." },
  { id: "armGrip", machine: "arm", name: "Parallel gripper", category: "Arm", fn: "Closes on a part for pick and place.", spec: "Two-finger gripper." },

  { id: "dogBody", machine: "dog", name: "Dog body", category: "Frame", fn: "Holds compute, battery, and the four hips.", spec: "About 15 kg class EDU body.", stack: "unitree-ros2" },
  { id: "dogHead", machine: "dog", name: "Head and camera", category: "Sense", fn: "Looks ahead for obstacles and teleop.", spec: "Wide camera on the front of the body." },
  { id: "dogBattery", machine: "dog", name: "Dog battery", category: "Power", fn: "Powers the twelve joint motors.", spec: "High-voltage pack, about 2 to 4 hours on EDU." },
  { id: "dogCompute", machine: "dog", name: "Onboard computer", category: "Brain", fn: "Runs the gait and the ROS 2 bridge.", spec: "8-core computer, optional GPU module.", stack: "unitree-ros2" },
  { id: "dogImu", machine: "dog", name: "Body IMU", category: "Sense", fn: "Reports body tilt for balance.", spec: "IMU near the body center." },
  { id: "flHip", machine: "dog", name: "Front-left hip", category: "Drive", fn: "Abducts the front-left leg.", spec: "One of 12 joint motors." },
  { id: "frHip", machine: "dog", name: "Front-right hip", category: "Drive", fn: "Abducts the front-right leg.", spec: "One of 12 joint motors." },
  { id: "rlHip", machine: "dog", name: "Rear-left hip", category: "Drive", fn: "Abducts the rear-left leg.", spec: "One of 12 joint motors." },
  { id: "rrHip", machine: "dog", name: "Rear-right hip", category: "Drive", fn: "Abducts the rear-right leg.", spec: "One of 12 joint motors." },
  { id: "flLeg", machine: "dog", name: "Front-left leg", category: "Drive", fn: "Thigh, calf, and foot for the front-left leg.", spec: "Two more motors on this leg." },
  { id: "frLeg", machine: "dog", name: "Front-right leg", category: "Drive", fn: "Thigh, calf, and foot for the front-right leg.", spec: "Two more motors on this leg." },

  { id: "droneFrame", machine: "drone", name: "Quad frame", category: "Frame", fn: "Holds motors, stack, and battery on a 5-inch layout.", spec: "About 220 mm motor-to-motor class.", stack: "px4-autopilot" },
  { id: "m1", machine: "drone", name: "Front-left motor", category: "Drive", fn: "Spins one propeller. Opposite motors share a spin direction.", spec: "Brushless motor for a 5-inch prop." },
  { id: "m2", machine: "drone", name: "Front-right motor", category: "Drive", fn: "Second lift motor.", spec: "Brushless motor." },
  { id: "m3", machine: "drone", name: "Rear-left motor", category: "Drive", fn: "Third lift motor.", spec: "Brushless motor." },
  { id: "m4", machine: "drone", name: "Rear-right motor", category: "Drive", fn: "Fourth lift motor.", spec: "Brushless motor." },
  { id: "props", machine: "drone", name: "Propellers", category: "Drive", fn: "Turn motor speed into thrust.", spec: "5-inch props, matched to the motors." },
  { id: "fc", machine: "drone", name: "Flight controller", category: "Brain", fn: "Runs attitude control and failsafe.", spec: "PX4-class controller.", stack: "px4-autopilot" },
  { id: "droneBatt", machine: "drone", name: "Flight battery", category: "Power", fn: "Supplies hover current.", spec: "Planning hover power depends on mass and props." },
  { id: "droneCam", machine: "drone", name: "FPV camera", category: "Sense", fn: "Looks forward for the pilot or a companion computer.", spec: "Small forward camera." },
  { id: "droneRx", machine: "drone", name: "Receiver", category: "Brain", fn: "Takes pilot or companion commands.", spec: "RC receiver or telemetry radio.", stack: "mavros" },

  { id: "pcb", machine: "board", name: "PCB", category: "Frame", fn: "The board that carries the microcontroller and headers.", spec: "Uno-style outline." },
  { id: "mcu", machine: "board", name: "Microcontroller", category: "Brain", fn: "Runs the sketch.", spec: "ATmega328P, 16 MHz.", stack: "micro-ros-arduino" },
  { id: "usb", machine: "board", name: "USB jack", category: "Brain", fn: "Uploads the sketch and powers the board from a computer.", spec: "USB-B on a classic Uno." },
  { id: "barrel", machine: "board", name: "Barrel jack", category: "Power", fn: "Takes a wall supply when USB is not enough.", spec: "7 to 12 V typical input." },
  { id: "reg", machine: "board", name: "Regulator", category: "Power", fn: "Makes 5 V from the barrel jack.", spec: "On-board 5 V regulator." },
  { id: "pin5v", machine: "board", name: "5 V pin", category: "Power", fn: "Powers sensors and servos that want 5 V.", spec: "5 V rail." },
  { id: "pin3v3", machine: "board", name: "3.3 V pin", category: "Power", fn: "Powers 3.3 V sensors.", spec: "3.3 V rail, limited current." },
  { id: "pinGnd", machine: "board", name: "Ground pins", category: "Power", fn: "Shared return for every module.", spec: "Several GND pins." },
  { id: "digital", machine: "board", name: "Digital header", category: "Brain", fn: "Digital I/O, including PWM pins.", spec: "D0 to D13. PWM on 3, 5, 6, 9, 10, 11." },
  { id: "analog", machine: "board", name: "Analog header", category: "Sense", fn: "Reads analog sensors.", spec: "A0 to A5." },
  { id: "led", machine: "board", name: "Status LED", category: "Sense", fn: "On-board LED, usually on pin 13.", spec: "Blink sketches toggle this LED." },
  { id: "reset", machine: "board", name: "Reset button", category: "Brain", fn: "Restarts the sketch.", spec: "Tactile reset." },
  { id: "crystal", machine: "board", name: "Clock crystal", category: "Brain", fn: "Times the microcontroller.", spec: "16 MHz crystal." },
];

export const ASSEMBLE_STEPS = [
  { n: 1, title: "Lay the chassis plate", part: "chassis", note: "Start with the deck. Leave room at the front for the sensor." },
  { n: 2, title: "Mount the gear motors", part: "motors", note: "Bolt the motors so both shafts on one side spin the same way." },
  { n: 3, title: "Press on the wheels", part: "wheels", note: "Seat each wheel fully on its shaft." },
  { n: 4, title: "Add the battery and switch", part: "battery", note: "Keep the pack low and the switch easy to reach." },
  { n: 5, title: "Install the motor driver", part: "driver", note: "Give the driver its own battery feed." },
  { n: 6, title: "Install the controller and IMU", part: "controller", note: "Place the IMU near the center, aligned with the deck." },
  { n: 7, title: "Mount the distance sensor", part: "sonar", note: "Point it forward, clear of the wheels." },
  { n: 8, title: "Fit the base servo", part: "baseServo", note: "Center the servo before you attach the horn." },
  { n: 9, title: "Attach the shoulder servo", part: "shoulderServo", note: "The shoulder carries the arm. Tighten the horn screw." },
  { n: 10, title: "Add the arm links and elbow", part: "elbowServo", note: "Check that the elbow can fold without hitting the deck." },
  { n: 11, title: "Attach the wrist servo", part: "wristServo", note: "Leave cable slack so the wrist can tilt." },
  { n: 12, title: "Fit the gripper", part: "gripper", note: "Open and close it by hand before power." },
  { n: 13, title: "Wire the rover", part: "wires", note: "Share ground, keep motor leads away from the sensor cable." },
];

export const WIRE_MISSIONS = [
  {
    id: "servo",
    title: "Servo sweep",
    goal: "Make the base servo sweep.",
    need: [
      { part: "SIG", board: "D9", pwm: true },
      { part: "V+", board: "5V" },
      { part: "GND", board: "GND" },
    ],
  },
  {
    id: "sonar",
    title: "Distance sensor",
    goal: "Read range from the ultrasonic sensor.",
    need: [
      { part: "VCC", board: "5V" },
      { part: "TRIG", board: "D10" },
      { part: "ECHO", board: "D11" },
      { part: "GND", board: "GND" },
    ],
  },
  {
    id: "motor",
    title: "Drive motors",
    goal: "Let the driver spin the motors.",
    need: [
      { part: "ENA", board: "D3", pwm: true },
      { part: "IN1", board: "D5" },
      { part: "IN2", board: "D6" },
      { part: "GND", board: "GND" },
    ],
  },
] as const;

export const BOARD_PINS = ["5V", "3V3", "GND", "D2", "D3", "D5", "D6", "D9", "D10", "D11", "A0"];
export const PWM_PINS = new Set(["D3", "D5", "D6", "D9", "D10", "D11"]);

export const CODE_PRESETS: Record<string, string> = {
  "Wave hello": "base(20)\nwait(400)\nbase(160)\nwait(400)\nbase(90)",
  "Pick and place": "grip(open)\nshoulder(40)\nelbow(110)\nwait(300)\ngrip(close)\nshoulder(80)\nbase(140)\ngrip(open)",
  "Patrol square": "repeat(4) {\n  drive(forward, 800)\n  turn(left, 400)\n}",
  "Sensor check": "print(distance())\nled(on)\nwait(300)\nled(off)",
};

export const ARDUINO_SKETCHES: Record<string, string> = {
  "Servo sweep": `#include <Servo.h>
Servo base;
void setup() { base.attach(9); }
void loop() {
  for (int a = 0; a <= 180; a++) { base.write(a); delay(15); }
  for (int a = 180; a >= 0; a--) { base.write(a); delay(15); }
}`,
  "Read distance": `const int trig = 10;
const int echo = 11;
void setup() { pinMode(trig, OUTPUT); pinMode(echo, INPUT); Serial.begin(9600); }
void loop() {
  digitalWrite(trig, LOW); delayMicroseconds(2);
  digitalWrite(trig, HIGH); delayMicroseconds(10);
  digitalWrite(trig, LOW);
  long us = pulseIn(echo, HIGH);
  Serial.println(us * 0.0343 / 2.0);
  delay(200);
}`,
  "Drive forward": `void setup() { pinMode(5, OUTPUT); pinMode(6, OUTPUT); pinMode(3, OUTPUT); }
void loop() {
  digitalWrite(5, HIGH); digitalWrite(6, LOW); analogWrite(3, 160);
  delay(800);
  analogWrite(3, 0);
  delay(400);
}`,
};

export const QUIZ = [
  { q: "Why does a motor need a driver instead of a controller pin?", a: 1, choices: ["The pin is too slow", "The pin cannot supply motor current", "The motor only runs on USB"], why: "A logic pin can signal the driver. The driver switches battery current." },
  { q: "An ultrasonic echo returns in 3499 µs. About how far is the wall?", a: 0, choices: ["60 cm", "120 cm", "30 cm"], why: "Distance is echo time times 0.0343 cm/µs, divided by 2." },
  { q: "A hobby servo pulse of 1500 µs usually means what?", a: 2, choices: ["Fully closed", "Fully open", "About the center angle"], why: "About 1000 µs and 2000 µs are the ends. 1500 µs is near center." },
  { q: "Two 3.7 V cells in series make what nominal pack?", a: 1, choices: ["3.7 V", "7.4 V", "11.1 V"], why: "Series voltages add." },
  { q: "Why share ground between the board and the driver?", a: 0, choices: ["Signals need a common return", "Ground replaces the battery", "Ground cools the motors"], why: "A signal is a voltage relative to ground. Separate grounds make the signal meaningless." },
  { q: "How does a quadcopter yaw?", a: 2, choices: ["It tilts all four motors the same way", "It speeds up only the front motors", "It changes the speed of opposite-spin pairs"], why: "Yaw comes from reaction torque. Speeding one spin direction and slowing the other turns the craft." },
  { q: "Which Uno pins can output PWM?", a: 1, choices: ["D2 and A0", "D3, D5, D6, D9, D10, D11", "Only the 5 V pin"], why: "Those six pins have hardware PWM." },
  { q: "What does the D term in PID react to?", a: 0, choices: ["How fast the error is changing", "The accumulated error", "The battery voltage"], why: "D looks at the rate of change of error and damps overshoot." },
  { q: "Inverse kinematics answers which question?", a: 2, choices: ["Where the hand is, given joint angles", "How hot the motor is", "Which joint angles put the hand on a target"], why: "Forward kinematics maps joints to pose. Inverse kinematics maps a pose back to joints." },
  { q: "A 5 V supply, a 2 V LED, and 15 mA need about what resistor?", a: 1, choices: ["20 Ω", "200 Ω", "2 kΩ"], why: "R = (5 - 2) / 0.015 = 200 Ω. The next common value is 220 Ω." },
  { q: "What does gear ratio trade?", a: 0, choices: ["Speed for torque", "Voltage for current only", "Mass for color"], why: "A higher reduction lowers output speed and raises output torque." },
  { q: "Why plan LiPo runtime at about 80 percent of the label capacity?", a: 2, choices: ["The label is always double", "Motors ignore voltage", "Usable capacity falls with age, load, and a safe cutoff"], why: "A pack rarely delivers its full printed capacity in a robot." },
];

export const LESSONS = [
  { title: "Voltage, current, resistance", formula: "V = I × R", jump: "calc", detail: "Pick two values and the third follows. Power is V times I." },
  { title: "LED resistor", formula: "R = (Vs − Vf) / I", jump: "calc", detail: "Drop the LED forward voltage, then size the resistor for the wanted current." },
  { title: "PWM duty cycle", formula: "duty = pulse / period", jump: "sensors", detail: "A servo reads pulse width. Duty cycle is that pulse over the 20 ms frame." },
  { title: "H-bridge", formula: "direction = IN1, IN2; speed = PWM", jump: "schem", detail: "Two direction pins and one enable pin drive one motor channel." },
  { title: "Ultrasonic range", formula: "d = t × 0.0343 / 2", jump: "sensors", detail: "Sound goes to the wall and back, so divide the round trip by two." },
  { title: "Shared ground", formula: "Vsignal = Vpin − Vgnd", jump: "wire", detail: "Every module needs the same ground as the board." },
  { title: "Gear ratio", formula: "ratio = teeth out / teeth in", jump: "calc", detail: "Output speed falls and torque rises by the same ratio, ignoring loss." },
  { title: "Servo torque", formula: "τ = F × r", jump: "calc", detail: "A load farther from the shaft needs more torque." },
  { title: "Wheel speed", formula: "v = ω × r", jump: "calc", detail: "Linear speed is wheel angular speed times radius." },
  { title: "Battery runtime", formula: "hours = 0.8 × mAh / mA", jump: "sensors", detail: "Plan on about 80 percent of the printed capacity." },
  { title: "PID", formula: "u = Kp e + Ki ∫e + Kd de/dt", jump: "schem", detail: "P reacts now, I removes leftover error, D damps the approach." },
  { title: "Forward kinematics", formula: "pose = f(joint angles)", jump: "explore", detail: "Joint angles tell you where the hand is." },
  { title: "Inverse kinematics", formula: "joints = f⁻¹(target)", jump: "schem", detail: "A target pose tells you the joint angles." },
  { title: "Sim to real", formula: "real ≈ sim + friction, delay, backlash", jump: "sim", detail: "A policy that walks in a clean sim can slip when the floor, delay, or payload changes." },
];

export const ROADMAP = [
  { n: 1, title: "Electronics basics", mode: "calc", detail: "Voltage, current, resistance, and a safe LED." },
  { n: 2, title: "Microcontrollers", mode: "code", detail: "Upload a sketch and blink a pin." },
  { n: 3, title: "Motors and drivers", mode: "wire", detail: "Drive a motor through an H-bridge." },
  { n: 4, title: "Sensors", mode: "sensors", detail: "Turn an echo into a distance." },
  { n: 5, title: "Kinematics and control", mode: "schem", detail: "Move a joint with PID and place a hand with IK." },
  { n: 6, title: "ROS 2 and simulation", mode: "recipes", detail: "Take a catalog stack into a simulator first." },
  { n: 7, title: "Robot learning", mode: "vla", detail: "See a plan become joint motion, then read the learning stacks." },
];

export const PLATFORMS = [
  { id: "fr3", name: "Franka FR3", dof: "7", payload: "3 kg", reach: "855 mm", weight: "about 18 kg", rate: "1 kHz class", actuator: "Torque-sensed joints", href: "https://franka.de/franka-research-3", stack: "franka-ros2" },
  { id: "go2", name: "Unitree Go2 EDU", dof: "12", payload: "about 8 kg", reach: "legged", weight: "about 15 kg", rate: "gait controller", actuator: "12 joint motors", href: "https://www.unitree.com/go2/", stack: "unitree-ros2" },
  { id: "aloha", name: "ALOHA ViperX-300", dof: "6", payload: "750 g", reach: "750 mm", weight: "about 4.75 kg", rate: "servo bus", actuator: "Dynamixel servos", href: "https://docs.trossenrobotics.com/interbotix_xsarms_docs/specifications/avx300s.html", stack: "aloha" },
  { id: "ur5e", name: "UR5e", dof: "6", payload: "5 kg", reach: "850 mm", weight: "20.7 kg", rate: "500 Hz class", actuator: "Brushless joints", href: "https://www.universal-robots.com/manuals/EN/HTML/SW5_25/Content/prod-usr-man/complianceUR5e/H_g5_sections/appendix_g5/tech_spec_sheet.htm", stack: "ur-ros2-driver" },
  { id: "spot", name: "Spot", dof: "12", payload: "up to 14 kg recommended", reach: "legged", weight: "33.8 kg", rate: "Spot API", actuator: "12 joint motors", href: "https://support.bostondynamics.com/s/article/spot-specifications", stack: "spot-ros2-driver" },
];

export const BOM_PRESETS = {
  "6-DOF arm": [
    { group: "Compute", name: "Arm computer", cost: 180, mass: 400, power: 25 },
    { group: "Actuators", name: "Six joint servos", cost: 240, mass: 900, power: 60 },
    { group: "Sensing", name: "Wrist camera", cost: 40, mass: 40, power: 2 },
    { group: "Power", name: "12 V supply", cost: 35, mass: 400, power: 0 },
    { group: "Frame & mechanics", name: "Printed links and base", cost: 80, mass: 700, power: 0 },
    { group: "Extras", name: "Cables and fasteners", cost: 20, mass: 80, power: 0 },
  ],
  Quadruped: [
    { group: "Compute", name: "Gait computer", cost: 220, mass: 200, power: 20 },
    { group: "Actuators", name: "Twelve joint motors", cost: 900, mass: 2400, power: 180 },
    { group: "Sensing", name: "IMU and camera", cost: 60, mass: 40, power: 3 },
    { group: "Power", name: "Legged battery", cost: 120, mass: 700, power: 0 },
    { group: "Frame & mechanics", name: "Body and legs", cost: 260, mass: 1800, power: 0 },
    { group: "Extras", name: "Feet and wiring", cost: 40, mass: 120, power: 0 },
  ],
  Rover: [
    { group: "Compute", name: "Rover computer", cost: 80, mass: 120, power: 15 },
    { group: "Actuators", name: "Four gear motors", cost: 40, mass: 200, power: 20 },
    { group: "Sensing", name: "2D lidar and IMU", cost: 120, mass: 190, power: 3 },
    { group: "Power", name: "Battery and regulator", cost: 45, mass: 400, power: 0 },
    { group: "Frame & mechanics", name: "Chassis and wheels", cost: 70, mass: 900, power: 0 },
    { group: "Extras", name: "Hub and cables", cost: 25, mass: 80, power: 1 },
  ],
  "Mobile manipulator": [
    { group: "Compute", name: "Base computer", cost: 220, mass: 300, power: 25 },
    { group: "Actuators", name: "Drive motors and arm servos", cost: 380, mass: 1400, power: 70 },
    { group: "Sensing", name: "Lidar and wrist camera", cost: 160, mass: 220, power: 5 },
    { group: "Power", name: "Shared battery", cost: 90, mass: 800, power: 0 },
    { group: "Frame & mechanics", name: "Base and arm links", cost: 200, mass: 2200, power: 0 },
    { group: "Extras", name: "E-stop and cables", cost: 35, mass: 100, power: 0 },
  ],
} as const;

export const LAB_LIBRARY = [
  { kind: "video", topic: "ROS 2", title: "Open Robotics project updates at a PX4 keynote", href: "https://www.youtube.com/watch?v=Nk16W95ghS4", embed: "Nk16W95ghS4", source: "PX4 Autopilot" },
  { kind: "video", topic: "Arduino", title: "Arduino CLI: Getting Started", href: "https://www.youtube.com/watch?v=J-qGn1eEidA", embed: "J-qGn1eEidA", source: "Arduino" },
  { kind: "video", topic: "PX4", title: "PX4 development environment on Linux", href: "https://www.youtube.com/watch?v=OtValQdAdrU", embed: "OtValQdAdrU", source: "PX4 Autopilot" },
  { kind: "video", topic: "PX4", title: "PX4 software-in-the-loop testing", href: "https://www.youtube.com/watch?v=j4EZoyoVZD8", embed: "j4EZoyoVZD8", source: "PX4 Autopilot" },
  { kind: "video", topic: "Isaac Lab", title: "Accelerating robot learning with Isaac Lab", href: "https://www.youtube.com/watch?v=8NoJZkabpGA", embed: "8NoJZkabpGA", source: "NVIDIA Omniverse" },
  { kind: "course", topic: "ROS 2", title: "ROS 2 Jazzy tutorials", href: "https://docs.ros.org/en/jazzy/Tutorials.html", source: "Open Robotics docs" },
  { kind: "course", topic: "Arduino", title: "Arduino built-in examples", href: "https://docs.arduino.cc/built-in-examples/", source: "Arduino docs" },
  { kind: "docs", topic: "PX4", title: "PX4 user guide", href: "https://docs.px4.io/main/en/", source: "PX4 docs" },
  { kind: "docs", topic: "MoveIt", title: "MoveIt 2 tutorials", href: "https://moveit.picknik.ai/main/doc/tutorials/tutorials.html", source: "MoveIt docs" },
  { kind: "tool", topic: "Simulation", title: "Gazebo", href: "https://gazebosim.org/", source: "Open Robotics" },
  { kind: "tool", topic: "Control", title: "micro-ROS", href: "https://micro.ros.org/", source: "micro-ROS" },
] as const;

export const QUICKSTART_STEPS: Record<string, string[]> = {
  "ROS 2 Jazzy": ["Install ROS 2 Jazzy from docs.ros.org.", "Source /opt/ros/jazzy/setup.bash.", "Run the talker demo, then start a listener in a second terminal."],
  MuJoCo: ["Install the mujoco Python package.", "Open the viewer.", "Load a model XML and step the simulation."],
  "Isaac Lab": ["Install Isaac Sim and Isaac Lab.", "Run the empty-scene tutorial.", "Confirm the viewport opens before training a task."],
  LeRobot: ["Install lerobot.", "Download a public dataset.", "Visualize one episode before training."],
  Genesis: ["Install genesis-world.", "Run the hello tutorial.", "Check that the scene steps without a GPU error."],
  Drake: ["Install Drake.", "Launch Meldis or a tutorial notebook.", "Open one example system and step it."],
  Nav2: ["Source ROS 2.", "Launch the TurtleBot simulation bringup.", "Send a navigation goal in RViz."],
  PX4: ["Clone PX4-Autopilot.", "Build the SITL target.", "Take off in the simulator, then land."],
  ArduPilot: ["Install the ArduPilot toolchain.", "Start sim_vehicle for ArduCopter.", "Arm, take off, and land in the console."],
  "MoveIt 2": ["Source the MoveIt workspace.", "Launch the demo.", "Plan and execute one pose goal."],
  Gazebo: ["Install Gazebo.", "Launch the shapes world.", "Confirm the server and GUI stay in sync."],
};

export const QUICKSTARTS = [
  { name: "ROS 2 Jazzy", stack: "ros2", cmd: "source /opt/ros/jazzy/setup.bash\nros2 run demo_nodes_cpp talker" },
  { name: "MuJoCo", stack: "mujoco", cmd: "python -m mujoco.viewer" },
  { name: "Isaac Lab", stack: "isaac-lab", cmd: "./isaaclab.sh -p scripts/tutorials/00_sim/create_empty.py" },
  { name: "LeRobot", stack: "lerobot", cmd: "python -m lerobot.scripts.visualize_dataset --repo-id lerobot/pusht" },
  { name: "Genesis", stack: "genesis-world", cmd: "python examples/tutorials/hello_genesis.py" },
  { name: "Drake", stack: "drake", cmd: "bazel run //tools:meldis" },
  { name: "Nav2", stack: "nav2", cmd: "ros2 launch nav2_bringup tb3_simulation_launch.py" },
  { name: "PX4", stack: "px4-autopilot", cmd: "make px4_sitl gz_x500" },
  { name: "ArduPilot", stack: "ardupilot", cmd: "sim_vehicle.py -v ArduCopter --console --map" },
  { name: "MoveIt 2", stack: "moveit-2", cmd: "ros2 launch moveit2_tutorials demo.launch.py" },
  { name: "Gazebo", stack: "gazebo-sim", cmd: "gz sim shapes.sdf" },
];

export function partsFor(machine: MachineId) {
  return LAB_PARTS.filter((part) => part.machine === machine);
}
