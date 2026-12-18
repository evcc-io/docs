import { deviceDetailPaths, deviceMarkdownEndpoint } from "@utils/devices";

export const getStaticPaths = async () => [
  ...(await deviceDetailPaths({
    prefix: "chargers",
    urlType: "heating",
    channel: "release",
    filterType: "heating",
  })),
  ...(await deviceDetailPaths({
    prefix: "tempsensors",
    urlType: "heating",
    channel: "release",
  })),
];

export const GET = deviceMarkdownEndpoint("heating", (entry: any) =>
  entry.collection.startsWith("tempsensors") ? "tempsensor" : "heating",
);
