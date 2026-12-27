import fs from "fs";
import waitOn from "wait-on";
import axios from "axios";
import { exec, execSync } from "child_process";
import playwrightConfig from "../../playwright.config";
import { mergeYaml } from "./yaml";

const BASE_URL = playwrightConfig.use.baseURL;

const DB_PATH = "./evcc.db";
const BINARY = "./evcc";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function start(config, sqlDumps, flags = []) {
  await _clean();
  if (sqlDumps) {
    await _restoreDatabase(sqlDumps);
  }
  await _start(config, flags);
}

export async function stop() {
  await _stop();
  await _clean();
}

export async function restart(config, flags = []) {
  await _stop();
  await _start(config, flags);
}

export async function cleanRestart(config) {
  await _stop();
  await _clean();
  await _start(config);
}

async function _restoreDatabase(sqlDumps) {
  const dumps = Array.isArray(sqlDumps) ? sqlDumps : [sqlDumps];
  for (const dump of dumps) {
    console.log("loading database", dump);
    execSync(`sqlite3 ${DB_PATH} < recipes/${dump}`, {
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "ignore"],
    });
  }
}

let instance = null;

async function _start(config, flags = []) {
  const configPath =
    typeof config === "string"
      ? `recipes/${config}`
      : mergeYaml(`recipes/${config[0]}`, `recipes/${config[1]}`);

  console.log("starting evcc", { config, flags });
  const port = new URL(BASE_URL).port;
  const flagArgs = flags.map((flag) => JSON.stringify(flag)).join(" ");
  instance = exec(
    `EVCC_DATABASE_DSN=${DB_PATH} EVCC_NETWORK_PORT=${port} EVCC_OCPP_PORT=12099 EVCC_EEBUS_PORT=13099 ${BINARY} --config ${configPath} ${flagArgs}`,
  );
  instance.stdout.pipe(process.stdout);
  instance.stderr.pipe(process.stderr);
  instance.on("exit", (code) => {
    if (code !== 0) {
      console.log("evcc terminated");
    }
  });
  // wait for apiReady so tests don't race a half-started backend
  const jq = encodeURIComponent(".apiReady|select(.)");
  const ready = `${BASE_URL.replace(/^http/, "http-get")}/api/state?jq=${jq}`;
  await waitOn({ resources: [ready], timeout: 90000 });
}

async function _stop() {
  console.log("shutting down evcc");
  instance.kill("SIGKILL");
  await waitOn({ resources: [BASE_URL], reverse: true });
  await sleep(300);
}

async function _clean() {
  if (fs.existsSync(DB_PATH)) {
    console.log("delete database", DB_PATH);
    fs.unlinkSync(DB_PATH);
  }
}
