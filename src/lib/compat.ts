export type CompatRow = {
  id: string;
  ros: string;
  ubuntu: string;
  gazebo: string;
  jetson: string;
  eol: string;
  status: "recommended" | "supported" | "ending" | "eol";
  note: string;
};

export const COMPAT_ROWS: CompatRow[] = [
  {
    id: "lyrical",
    ros: "ROS 2 Lyrical Luth",
    ubuntu: "Ubuntu 26.04",
    gazebo: "Gazebo Jetty",
    jetson: "JetPack 7 is Ubuntu 24.04, so Lyrical is not the Jetson default",
    eol: "May 2031",
    status: "recommended",
    note: "Current LTS pairing for a new desktop or CI image.",
  },
  {
    id: "jazzy",
    ros: "ROS 2 Jazzy Jalisco",
    ubuntu: "Ubuntu 24.04",
    gazebo: "Gazebo Harmonic",
    jetson: "JetPack 7 · Ubuntu 24.04 · Orin and Thor",
    eol: "May 2029",
    status: "supported",
    note: "Previous LTS pairing. Use this on Jetson Orin with JetPack 7.",
  },
  {
    id: "humble",
    ros: "ROS 2 Humble Hawksbill",
    ubuntu: "Ubuntu 22.04",
    gazebo: "Gazebo Fortress",
    jetson: "JetPack 6 · Ubuntu 22.04 · Orin",
    eol: "May 2027",
    status: "ending",
    note: "Still supported, but the LTS window closes in May 2027. Plan the move to Jazzy or Lyrical.",
  },
  {
    id: "kilted",
    ros: "ROS 2 Kilted Kaiju",
    ubuntu: "Ubuntu 24.04",
    gazebo: "Gazebo Ionic",
    jetson: "Not a Jetson LTS target",
    eol: "30 Nov 2026",
    status: "eol",
    note: "Kilted support ended on 30 Nov 2026. Gazebo Ionic ends in Dec 2026.",
  },
  {
    id: "noetic",
    ros: "ROS 1 Noetic",
    ubuntu: "Ubuntu 20.04",
    gazebo: "Gazebo Classic 11",
    jetson: "Not a current Jetson target",
    eol: "Noetic May 2025 · Classic 11 Jan 2025",
    status: "eol",
    note: "ROS 1 Noetic ended in May 2025. Gazebo Classic 11 ended on 29 Jan 2025.",
  },
];

export function dockerfileFor(row: CompatRow, goal: "sim" | "robot" | "jetson") {
  if (row.status === "eol") {
    return {
      error: `${row.ros} is end of life. Pick Lyrical, Jazzy, or Humble.`,
      dockerfile: "",
      apt: "",
    };
  }
  const distro = row.id;
  const ubuntu = row.ubuntu.replace("Ubuntu ", "");
  const codename = ubuntu === "26.04" ? "resolute" : ubuntu === "24.04" ? "noble" : "jammy";
  const packages =
    goal === "sim"
      ? `ros-${distro}-desktop ros-${distro}-ros-gz`
      : goal === "jetson"
        ? `ros-${distro}-ros-base`
        : `ros-${distro}-ros-base ros-${distro}-ros2-control`;

  const jetsonBlock =
    goal === "jetson" && row.id === "lyrical"
      ? "Lyrical targets Ubuntu 26.04. JetPack 6 is Ubuntu 22.04 and JetPack 7 is Ubuntu 24.04. Use Humble or Jazzy on the robot computer."
      : goal === "jetson" && row.id === "jazzy"
        ? "Jazzy matches JetPack 7 on Ubuntu 24.04. Flash the NVIDIA JetPack image first. This snippet is not a Jetson board-support install."
        : goal === "jetson" && row.id === "humble"
          ? "Humble matches JetPack 6 on Ubuntu 22.04. Flash the NVIDIA JetPack image first. This snippet is not a Jetson board-support install."
          : "";

  const dockerfile = `FROM ubuntu:${ubuntu}
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends \\
    curl gnupg lsb-release locales \\
    && locale-gen en_US.UTF-8
ENV LANG=en_US.UTF-8
RUN curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key \\
    -o /usr/share/keyrings/ros-archive-keyring.gpg \\
    && echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] http://packages.ros.org/ros2/ubuntu ${codename} main" \\
    > /etc/apt/sources.list.d/ros2.list
RUN apt-get update && apt-get install -y --no-install-recommends ${packages} \\
    && rm -rf /var/lib/apt/lists/*
SHELL ["/bin/bash", "-lc"]
CMD ["bash"]
`;

  const apt = `sudo apt update
sudo apt install -y ${packages}
source /opt/ros/${distro}/setup.bash`;

  return {
    error: jetsonBlock,
    dockerfile: goal === "jetson" && row.id === "lyrical" ? "" : dockerfile,
    apt: goal === "jetson" && row.id === "lyrical" ? "" : apt,
  };
}
