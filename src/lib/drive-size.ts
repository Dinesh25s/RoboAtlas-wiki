export type DriveInput = {
  massKg: number;
  wheelRadiusM: number;
  slopeDeg: number;
  accelMps2: number;
  rollingResistance: number;
  gearRatio: number;
  efficiency: number;
  wheelCount: number;
  speedMps: number;
  hours: number;
  voltage: number;
  dod: number;
  friction: number;
};

export function sizeDrive(input: DriveInput) {
  const g = 9.80665;
  const slope = (input.slopeDeg * Math.PI) / 180;
  const forceRoll = input.rollingResistance * input.massKg * g * Math.cos(slope);
  const forceGrade = input.massKg * g * Math.sin(slope);
  const forceAccel = input.massKg * input.accelMps2;
  const force = forceRoll + forceGrade + forceAccel;
  const tractionLimit = input.friction * input.massKg * g * Math.cos(slope);
  const wheelTorque = (force * input.wheelRadiusM) / input.wheelCount;
  const motorTorque = wheelTorque / (input.gearRatio * input.efficiency);
  const wheelRpm = (input.speedMps / (2 * Math.PI * input.wheelRadiusM)) * 60;
  const motorRpm = wheelRpm * input.gearRatio;
  const mechanicalPowerW = force * input.speedMps;
  const electricalPowerW = mechanicalPowerW / input.efficiency;
  const energyWh = (electricalPowerW * input.hours) / input.dod;
  const capacityAh = energyWh / input.voltage;

  return {
    forceRoll,
    forceGrade,
    forceAccel,
    force,
    tractionLimit,
    tractionOk: force <= tractionLimit,
    wheelTorque,
    motorTorque,
    wheelRpm,
    motorRpm,
    mechanicalPowerW,
    electricalPowerW,
    energyWh,
    capacityAh,
  };
}
