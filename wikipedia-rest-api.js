#!/usr/bin/env node
/**
 * Wikipedia REST API Scraper
 * Ambil ringkasan halaman Wikipedia lewat REST API.
 *
 * Usage:
 *   node wikipedia-rest-api.js --title "Indonesia"
 *   node wikipedia-rest-api.js --title "Indonesia" --text
 *
 * Credit: rizzDeveloperz — https://github.com/rizzDeveloperz
 */

import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_TIMEOUT_MS = 15000;
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const API_BASE = "https://en.wikipedia.org/api/rest_v1/page/summary/";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(url, { timeoutMs = DEFAULT_TIMEOUT_MS, retries = 1 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        headers: {
          "user-agent": USER_AGENT,
          "accept": "application/json",
          "accept-language": "id-ID,id;q=0.9,en;q=0.8"
        },
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      lastError = error;
      const retryable = error.name === "AbortError" || /HTTP (5\d\d|429)/.test(error.message);
      if (attempt < retries && retryable) await sleep(500 * (attempt + 1));
      else throw error;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}

export async function getSummary(title, { timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const value = String(title || "").trim();
  if (!value) throw new Error("Judul halaman wajib diisi. Contoh: --title Indonesia");
  const url = `${API_BASE}${encodeURIComponent(value)}`;
  const data = await fetchJson(url, { timeoutMs });
  return {
    title: data.title || value,
    description: data.description || "",
    extract: data.extract || "",
    url: data.content_urls?.desktop?.page || data.content_urls?.mobile?.page || ""
  };
}

function printHelp() {
  console.log(`
Usage:
  node wikipedia-rest-api.js --title "Halaman" [--text]

Options:
  --title Nama halaman Wikipedia (wajib)
  --text       Tampilkan teks manusiawi; default JSON
  --help       Tampilkan bantuan
`);
}

function printResult(result, asText) {
  if (asText) {
    console.log(`Judul: ${result.title}`);
    if (result.description) console.log(`Deskripsi: ${result.description}`);
    if (result.extract) console.log(`\n${result.extract}`);
    if (result.url) console.log(`\nURL: ${result.url}`);
    return;
  }
  console.log(JSON.stringify(result, null, 2));
}

function parseOptions(argv) {
  const options = { title: "", json: !argv.includes("--text") };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--json") options.json = true;
    else if (arg === "--text") options.json = false;
    else if (arg === "--title") {
      options.title = String(argv[index + 1] || "");
      index += 1;
    } else if (!arg.startsWith("--") && !options.title) {
      options.title = arg;
    }
  }
  return options;
}

async function main() {
  const options = parseOptions(process.argv.slice(2));
  if (process.argv.slice(2).includes("--help") || process.argv.slice(2).includes("-h")) {
    printHelp();
    return;
  }
  try {
    const result = await getSummary(options.title);
    printResult(result, !options.json);
  } catch (error) {
    if (options.json) console.error(JSON.stringify({ error: error.message }, null, 2));
    else console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}

const invokedDirectly = Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) main();
