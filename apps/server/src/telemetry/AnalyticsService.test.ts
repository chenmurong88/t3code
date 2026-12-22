import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, it } from "@effect/vitest";
import { TelemetryLockedError } from "@t3tools/contracts";
import * as Effect from "effect/Effect";
import * as Exit from "effect/Exit";
import * as FileSystem from "effect/FileSystem";
import * as Layer from "effect/Layer";
import * as Stream from "effect/Stream";

import * as ServerConfig from "../config.ts";
import * as AnalyticsService from "./AnalyticsService.ts";

it.layer(NodeServices.layer)("AnalyticsService", (it) => {
  it.effect("is a permanent no-op locked to off and creates no install id", () =>
    Effect.gen(function* () {
      const config = yield* ServerConfig.ServerConfig;
      const fs = yield* FileSystem.FileSystem;
      const analytics = yield* AnalyticsService.AnalyticsService;

      const status = yield* analytics.status;
      assert.deepEqual(status, {
        effectiveTier: "off",
        configuredTier: "off",
        lockedBy: "environment",
        lockDetail: "this build",
      });
      assert.deepEqual(yield* Stream.runCollect(analytics.statusChanges), [status]);

      assert.isFalse(yield* analytics.record("server.boot.heartbeat", { threadCount: 1 }));
      assert.isFalse(
        yield* analytics.recordError({
          runtime: "server",
          source: "test",
          errorTag: "Error",
        }),
      );
      yield* analytics.recordOwners([{ source: "connect", ownerId: "a".repeat(64) }], "server");
      yield* analytics.watchOwners([{ source: "device", ownerId: "b".repeat(64) }], "client");
      yield* analytics.flush;

      const exit = yield* Effect.exit(analytics.setTier({ tier: "full", raise: true }));
      assert.isTrue(Exit.isFailure(exit));
      assert.instanceOf(
        Exit.isFailure(exit)
          ? exit.cause.reasons[0]?._tag === "Fail" && exit.cause.reasons[0].error
          : undefined,
        TelemetryLockedError,
      );

      assert.isFalse(yield* fs.exists(config.anonymousIdPath));
    }).pipe(
      Effect.scoped,
      Effect.provide(
        Layer.merge(
          AnalyticsService.layer,
          ServerConfig.layerTest(process.cwd(), { prefix: "t3-analytics-noop-" }),
        ),
      ),
    ),
  );
});
