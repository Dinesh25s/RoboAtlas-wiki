# RoboAtlas Lab plan

This plan maps the robotbuildlab.dev experience, from the 29 Dec 2026 teardown and a fresh read of the public page and scripts, onto a RoboAtlas Lab. The Lab matches the features and the hands-on flow. It does not copy that site's code, wording, models, or assets. There is no follow gate, music toggle, or creator chip.

## Page shape

`/lab` is one lab page:

- Left rail: Pick a mode, 11 numbered modes, each with a one-line purpose.
- Center: react-three-fiber stage with machine chips and view controls.
- Right panel: the active mode, opening with a numbered 3-step how list.
- Below the stage: Interactive control labs, Build and compare labs, a 7-step roadmap, 14 lessons, and the six RoboAtlas build recipes.

Existing `/lab/[recipe]` pages and `/labs/[kind]` bays stay reachable.

## Machines and parts

Five machines, 59 named parts. Each part has a category, a function, a spec, and a catalog link where one exists.

| Machine | Parts | Controls |
| --- | --- | --- |
| Rover with a 4-joint arm | 16 | Base, shoulder, elbow, wrist, gripper; Home, Reach, Point up, Fold; drive pad and WASD |
| Industrial 6-axis arm | 9 | J1 to J6; pick-and-place demo |
| Robot dog | 11 | Trot, Stand, Sit, Wave, Lie down; gait speed and body height |
| 5-inch quadcopter | 10 | Arm, throttle, Take off, Land, roll, forward, yaw |
| Uno-style controller board | 13 | Upload sketch, blink delay |

Models are original low-poly assemblies built from boxes, cylinders, and spheres.

## Stage

Controls: 3/4, Front, Side, Top, Auto-rotate, Exploded view, Labels, Reset. Clicking a part opens a card with function, spec, Zoom in, and Open in Parts. Reduced motion disables auto-rotate and gait animation. The stage loads only in the browser.

## Modes

1. **Explore.** Move the selected machine with the controls above.
2. **Assemble.** 13 rover steps, progress bar, Back, Next, Auto build, jump list, Show finished.
3. **Wire it.** Missions for a servo sweep, an ultrasonic sensor, and a motor driver. Click a part pin, then a board pin. Run, Wire it for me, Clear. A wrong pin explains the miss, including when a signal needs a PWM pin.
4. **Code it.** A small script language drives the 3D rover: base, shoulder, elbow, wrist, grip, home, drive, turn, wait, led, print distance, repeat. Presets: Wave hello, Pick and place, Patrol square, Sensor check. A second tab shows original Arduino sketches with Copy and Show on robot.
5. **Sensors.** Ultrasonic wall from 2 to 400 cm, echo time, reading, and scope, using distance = echo × 0.0343 cm/µs ÷ 2. Servo pulse 1000 to 2000 µs with angle, duty cycle, and scope. Battery runtime at 80 percent of capacity.
6. **Schematics.** System block, H-bridge, sensor wiring, power distribution, board pinout, PID loop with P only, too much P, PD, and tuned presets, and 2-link arm IK that drives the 3D arm. Extra blueprints: a vision-language-action pipeline, 6-axis arm kinematics, and a sim-to-real loop.
7. **Calculators.** Ohm's law and LED resistor, gear ratio, servo torque, LiPo runtime, voltage divider, wheel speed.
8. **Parts.** Flip cards, filter by machine, Show in 3D.
9. **Find the part.** 8 rounds, score, timer, Skip, Hint.
10. **Quiz.** 12 questions with explanations and a score out of 12.
11. **Compare.** Motors, sensors, and boards. The chosen column highlights, and a matching part lights up in 3D.

## Below the stage

**Interactive control labs**

- VLA Sandbox, labeled as a browser simulation and not a trained model: instruction, parsed plan, action-token stream, IK on the 3D arm.
- PID Tuner: Kp, Ki, Kd, setpoint, step-response chart, overshoot, settling time inside ±2 percent, steady-state error, animated joint.
- Sim-to-Real Lab: dog with floor friction, camera latency, actuator backlash, and payload; Ideal and Harsh presets; domain randomization; 20 evaluation episodes with success rate, tracking error, body tilt, and foot slip.

**Build and compare labs**

- Robot compare: Franka FR3, Unitree Go2 EDU, ALOHA ViperX-300, UR5e, Spot, with datasheet links.
- Hardware BOM Builder: 6-DOF arm, quadruped, rover, mobile manipulator. Groups: Compute, Actuators, Sensing, Power, Frame and mechanics, Extras. Totals for cost, mass, and peak power, a cost bar, Copy BOM. Prices are estimates.
- Quick-start commands for ROS 2 Jazzy, MuJoCo, Isaac Lab, LeRobot, Genesis, Drake, Nav2, PX4, ArduPilot, MoveIt 2, and Gazebo, each linking a catalog record.

**Learning**

- Seven steps: electronics, microcontrollers, motors and drivers, sensors, kinematics and control, ROS 2 and simulation, robot learning. Each step opens a lab mode.
- Fourteen lessons, each with a key formula and a Try it jump.
- The six existing build recipes stay on the Lab page.

## RoboAtlas touch

Every part, lesson, and quick-start points at catalog stacks, Library books, or landmark papers where a record exists. Lesson, quiz, and assembly progress saves in `localStorage`. The visual system stays the RoboAtlas paper, ink, and teal theme.

## Datasheets used for compare

- Franka FR3: https://franka.de/franka-research-3 — 7 DoF, 3 kg payload, 855 mm reach, about 18 kg.
- Unitree Go2 EDU: https://www.unitree.com/go2/ — 12 motors, about 8 kg payload, about 15 kg.
- ALOHA ViperX-300: https://docs.trossenrobotics.com/interbotix_xsarms_docs/specifications/avx300s.html — 6 DoF, 750 g payload, 750 mm reach.
- UR5e: https://www.universal-robots.com/manuals/EN/HTML/SW5_25/Content/prod-usr-man/complianceUR5e/H_g5_sections/appendix_g5/tech_spec_sheet.htm — 6 DoF, 5 kg payload, 850 mm reach, 20.7 kg.
- Spot: https://support.bostondynamics.com/s/article/spot-specifications — 12 DoF, 33.8 kg, payload figures cited from that page.
