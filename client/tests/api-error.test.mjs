import assert from "node:assert/strict";
import test from "node:test";
import { AxiosError } from "axios";
import { getApiErrorMessage } from "../src/services/api-error.ts";

const requestError = (status, data) =>
  new AxiosError("request failed", undefined, undefined, undefined, { status, data });

test("network and timeout failures give useful retry guidance", () => {
  assert.match(getApiErrorMessage(new AxiosError("network"), "Fallback"), /connect/);
  assert.match(getApiErrorMessage(new AxiosError("timeout", "ECONNABORTED"), "Fallback"), /too long/);
});

test("validation arrays and strings are displayed safely", () => {
  assert.equal(getApiErrorMessage(requestError(400, { message: ["Name required", "Invalid color", null] }), "Fallback"), "Name required. Invalid color");
  assert.equal(getApiErrorMessage(requestError(409, { message: "Email already exists" }), "Fallback"), "Email already exists");
});

test("authorization and server failures do not disclose internal messages", () => {
  assert.match(getApiErrorMessage(requestError(401, {}), "Fallback"), /session/);
  assert.match(getApiErrorMessage(requestError(403, {}), "Fallback"), /permission/);
  assert.match(getApiErrorMessage(requestError(500, { message: "internal detail" }), "Fallback"), /server could not/);
  assert.equal(getApiErrorMessage(new Error("internal detail"), "Fallback"), "Fallback");
});
