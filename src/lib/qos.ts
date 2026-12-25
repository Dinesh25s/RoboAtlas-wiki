export type Middleware = "cyclonedds" | "fastdds" | "zenoh";
export type QosPreset = "wifi" | "lidar" | "fleet";

export function qosConfig(middleware: Middleware, preset: QosPreset) {
  const reliability = preset === "lidar" || preset === "wifi" ? "best_effort" : "reliable";
  const depth = preset === "lidar" ? 5 : preset === "wifi" ? 10 : 20;
  const why =
    preset === "lidar"
      ? "A spinning LiDAR publishes faster than a lossy link can acknowledge. RELIABLE plus KEEP_LAST(10) queues old scans and adds latency. BEST_EFFORT drops a late scan instead of stalling the controller."
      : preset === "wifi"
        ? "Wi-Fi loses packets. A reliable writer waits for acknowledgements and can stall the publisher. Start sensor topics on BEST_EFFORT, and keep RELIABLE for commands and maps that must arrive."
        : "A fleet needs discovery that does not flood every peer. Keep command topics reliable, and give each robot its own namespace so discovery traffic stays scoped.";

  const rosYaml = `/scan:
  reliability: ${reliability}
  history: keep_last
  depth: ${depth}
  durability: volatile
/cmd_vel:
  reliability: reliable
  history: keep_last
  depth: 10
  durability: volatile
`;

  const middlewareNote =
    middleware === "cyclonedds"
      ? "CycloneDDS XML below sets a conservative discovery peer list. Replace 192.168.1.10 with the robot or router address."
      : middleware === "fastdds"
        ? "Fast DDS is the ROS 2 default on many images. Multicast discovery is the usual Wi-Fi failure. Prefer an explicit peer list on a robot network."
        : "rmw_zenoh_cpp uses a router. Point every robot at the same router instead of relying on multicast discovery.";

  const config =
    middleware === "cyclonedds"
      ? `<?xml version="1.0" encoding="UTF-8" ?>
<CycloneDDS>
  <Domain>
    <General>
      <AllowMulticast>false</AllowMulticast>
    </General>
    <Discovery>
      <Peers>
        <Peer address="192.168.1.10"/>
      </Peers>
    </Discovery>
  </Domain>
</CycloneDDS>
`
      : middleware === "fastdds"
        ? `<?xml version="1.0" encoding="UTF-8" ?>
<dds>
  <profiles>
    <participant profile_name="robot" is_default_profile="true">
      <rtps>
        <builtin>
          <metatrafficUnicastLocatorList>
            <locator><udpv4><address>192.168.1.10</address></udpv4></locator>
          </metatrafficUnicastLocatorList>
        </builtin>
      </rtps>
    </participant>
  </profiles>
</dds>
`
        : `{
  "mode": "client",
  "connect": { "endpoints": ["tcp/192.168.1.10:7447"] },
  "scouting": { "multicast": { "enabled": false } }
}
`;

  return { reliability, depth, why, rosYaml, middlewareNote, config };
}
